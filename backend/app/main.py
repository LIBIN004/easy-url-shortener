from collections import defaultdict
from datetime import datetime, timedelta

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import ValidationError
from sqlalchemy import func
from sqlalchemy.orm import Session

from . import models, schemas
from .database import Base, engine, get_db
from .shortcode import encode_id, decode_code

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Easy URL Shortener API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_HOST = "http://localhost:8000"


def to_response(url: models.ShortURL) -> schemas.URLResponse:
    return schemas.URLResponse(
        id=url.id,
        original_url=url.original_url,
        short_code=url.short_code,
        short_url=f"{BASE_HOST}/{url.short_code}",
        created_at=url.created_at,
        click_count=url.click_count,
    )


@app.post("/api/urls", response_model=schemas.URLResponse, status_code=201)
def create_url(payload: schemas.URLCreateRequest, db: Session = Depends(get_db)):
    """Create (shorten) a new URL."""
    new_url = models.ShortURL(original_url=payload.original_url, short_code="pending")
    db.add(new_url)
    db.commit()
    db.refresh(new_url)

    new_url.short_code = encode_id(new_url.id)
    db.commit()
    db.refresh(new_url)

    return to_response(new_url)


@app.get("/api/urls", response_model=list[schemas.URLResponse])
def list_urls(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Return recent URLs, most recent first, paginated."""
    offset = (page - 1) * page_size
    urls = (
        db.query(models.ShortURL)
        .order_by(models.ShortURL.created_at.desc(), models.ShortURL.id.desc())
        .offset(offset)
        .limit(page_size)
        .all()
    )
    return [to_response(u) for u in urls]


@app.get("/api/urls/count")
def count_urls(db: Session = Depends(get_db)):
    total = db.query(func.count(models.ShortURL.id)).scalar()
    return {"total": total}


@app.get("/api/urls/{url_id}/analytics", response_model=schemas.AnalyticsResponse)
def get_analytics(url_id: int, db: Session = Depends(get_db)):
    url = db.query(models.ShortURL).filter(models.ShortURL.id == url_id).first()
    if not url:
        raise HTTPException(status_code=404, detail="URL not found")

    events = (
        db.query(models.ClickEvent)
        .filter(models.ClickEvent.url_id == url_id)
        .all()
    )
    by_day: dict[str, int] = defaultdict(int)
    for e in events:
        by_day[e.clicked_at.strftime("%Y-%m-%d")] += 1

    clicks_by_day = [
        schemas.ClickPoint(date=d, clicks=c)
        for d, c in sorted(by_day.items())
    ]

    return schemas.AnalyticsResponse(
        id=url.id,
        original_url=url.original_url,
        short_code=url.short_code,
        short_url=f"{BASE_HOST}/{url.short_code}",
        created_at=url.created_at,
        click_count=url.click_count,
        last_accessed_at=url.last_accessed_at,
        clicks_by_day=clicks_by_day,
    )


@app.get("/api/stats", response_model=schemas.StatsResponse)
def get_stats(days: int = Query(11, ge=1, le=90), db: Session = Depends(get_db)):
    """Aggregate URL creations and clicks per day for the statistics chart."""
    since = datetime.utcnow() - timedelta(days=days - 1)

    urls = db.query(models.ShortURL).filter(models.ShortURL.created_at >= since).all()
    events = db.query(models.ClickEvent).filter(models.ClickEvent.clicked_at >= since).all()

    creations_by_day: dict[str, int] = defaultdict(int)
    for u in urls:
        creations_by_day[u.created_at.strftime("%Y-%m-%d")] += 1

    clicks_by_day: dict[str, int] = defaultdict(int)
    for e in events:
        clicks_by_day[e.clicked_at.strftime("%Y-%m-%d")] += 1

    points = []
    for i in range(days):
        day = (since + timedelta(days=i)).strftime("%Y-%m-%d")
        points.append(
            schemas.StatsPoint(
                date=day,
                clicks=clicks_by_day.get(day, 0),
                creations=creations_by_day.get(day, 0),
            )
        )

    return schemas.StatsResponse(points=points)


@app.get("/{short_code}")
def redirect_short_url(short_code: str, db: Session = Depends(get_db)):
    """Resolve a short code, log the click, and redirect to the original URL."""
    url = db.query(models.ShortURL).filter(models.ShortURL.short_code == short_code).first()
    if not url:
        raise HTTPException(status_code=404, detail="Short URL not found")

    url.click_count += 1
    url.last_accessed_at = datetime.utcnow()
    db.add(models.ClickEvent(url_id=url.id))
    db.commit()

    return RedirectResponse(url=url.original_url, status_code=302)
