"""
Backend test suite.

Covers: URL creation, input validation, redirect behavior, and click-count
increment, plus listing and analytics endpoints. Uses an isolated in-memory
SQLite database so tests never touch the real app.db / seed data.
"""
import os
import sys

os.environ["DATABASE_URL"] = "sqlite:///:memory:"

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base, get_db

# Use a shared in-memory SQLite DB for the whole test session so all
# connections (test client + fixtures) see the same tables/data.
engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)


@pytest.fixture(autouse=True)
def clean_db():
    """Reset tables before every test for isolation."""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


# ---------------------------------------------------------------------------
# URL creation
# ---------------------------------------------------------------------------

def test_create_url_success():
    resp = client.post("/api/urls", json={"original_url": "https://www.example.com/some/page"})
    assert resp.status_code == 201
    body = resp.json()
    assert body["original_url"] == "https://www.example.com/some/page"
    assert body["short_code"]
    assert body["short_url"].endswith(body["short_code"])
    assert body["click_count"] == 0
    assert "id" in body and "created_at" in body


def test_create_url_generates_unique_codes():
    r1 = client.post("/api/urls", json={"original_url": "https://a.com"}).json()
    r2 = client.post("/api/urls", json={"original_url": "https://b.com"}).json()
    assert r1["short_code"] != r2["short_code"]


# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------

@pytest.mark.parametrize(
    "bad_url",
    [
        "",
        "   ",
        "not-a-url",
        "ftp://example.com",
        "http://",
        "https://nodotdomain",
    ],
)
def test_create_url_rejects_invalid_input(bad_url):
    resp = client.post("/api/urls", json={"original_url": bad_url})
    assert resp.status_code == 422


def test_create_url_missing_field():
    resp = client.post("/api/urls", json={})
    assert resp.status_code == 422


# ---------------------------------------------------------------------------
# Listing
# ---------------------------------------------------------------------------

def test_list_urls_returns_most_recent_first():
    client.post("/api/urls", json={"original_url": "https://first.com"})
    client.post("/api/urls", json={"original_url": "https://second.com"})
    resp = client.get("/api/urls")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body) == 2
    assert body[0]["original_url"] == "https://second.com"
    assert body[1]["original_url"] == "https://first.com"


def test_list_urls_pagination():
    for i in range(15):
        client.post("/api/urls", json={"original_url": f"https://site{i}.com"})
    page1 = client.get("/api/urls", params={"page": 1, "page_size": 10}).json()
    page2 = client.get("/api/urls", params={"page": 2, "page_size": 10}).json()
    assert len(page1) == 10
    assert len(page2) == 5


# ---------------------------------------------------------------------------
# Redirect + click increment
# ---------------------------------------------------------------------------

def test_redirect_resolves_and_increments_click_count():
    created = client.post("/api/urls", json={"original_url": "https://www.youtube.com/watch?v=abc"}).json()
    code = created["short_code"]

    resp = client.get(f"/{code}", follow_redirects=False)
    assert resp.status_code == 302
    assert resp.headers["location"] == "https://www.youtube.com/watch?v=abc"

    listing = client.get("/api/urls").json()
    updated = next(u for u in listing if u["short_code"] == code)
    assert updated["click_count"] == 1

    # click again -> increments further
    client.get(f"/{code}", follow_redirects=False)
    listing = client.get("/api/urls").json()
    updated = next(u for u in listing if u["short_code"] == code)
    assert updated["click_count"] == 2


def test_redirect_unknown_code_returns_404():
    resp = client.get("/does-not-exist", follow_redirects=False)
    assert resp.status_code == 404


# ---------------------------------------------------------------------------
# Analytics
# ---------------------------------------------------------------------------

def test_analytics_returns_click_history():
    created = client.post("/api/urls", json={"original_url": "https://analytics-target.com"}).json()
    code = created["short_code"]
    url_id = created["id"]

    client.get(f"/{code}", follow_redirects=False)
    client.get(f"/{code}", follow_redirects=False)

    resp = client.get(f"/api/urls/{url_id}/analytics")
    assert resp.status_code == 200
    body = resp.json()
    assert body["click_count"] == 2
    assert body["short_code"] == code
    assert isinstance(body["clicks_by_day"], list)
    assert sum(p["clicks"] for p in body["clicks_by_day"]) == 2


def test_analytics_unknown_id_returns_404():
    resp = client.get("/api/urls/999999/analytics")
    assert resp.status_code == 404


# ---------------------------------------------------------------------------
# Stats (chart data)
# ---------------------------------------------------------------------------

def test_stats_endpoint_returns_points():
    client.post("/api/urls", json={"original_url": "https://stats-target.com"})
    resp = client.get("/api/stats", params={"days": 7})
    assert resp.status_code == 200
    body = resp.json()
    assert len(body["points"]) == 7
    assert sum(p["creations"] for p in body["points"]) >= 1
