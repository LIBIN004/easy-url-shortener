"""Seed the database with sample shortened URLs and click history.

Run with: python seed.py
This wipes and recreates app.db so the demo always starts from a known,
reproducible state (10 URLs, varied dates, varied click counts, spread
across the last ~11 days so the statistics chart has data to show).
"""
import os
import random
from datetime import datetime, timedelta

from app.database import Base, engine, SessionLocal
from app import models
from app.shortcode import encode_id

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "app.db")

SEED_URLS = [
    "https://www.codester.com/items/3423/easy-url-shortener-with-analytics-php-mysql",
    "http://www.google.com",
    "http://tl.tc",
    "https://www.codester.com/items/3423/easy-url-shortener-with-analytics-php-mysql",
    "http://google.com",
    "http://google.com",
    "https://www.codester.com/",
    "https://db.tt/K4OBP9x2",
    "https://www.codester.com/",
    "https://www.youtube.com/watch?v=Gh3m0sQNdu8",
]

# days-ago for created_at, and total click counts, chosen to resemble the
# reference screenshot's "Recent URLs" table and its click/creation chart.
SEED_META = [
    (0, 2),   # today
    (4, 2),
    (6, 4),
    (6, 1),
    (9, 2),
    (9, 1),
    (10, 2),
    (10, 1),
    (11, 2),
    (11, 1),
]


def main():
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        now = datetime.utcnow()
        for original_url, (days_ago, clicks) in zip(SEED_URLS, SEED_META):
            created_at = now - timedelta(days=days_ago, hours=random.randint(0, 20))

            url = models.ShortURL(
                original_url=original_url,
                short_code="pending",
                created_at=created_at,
                click_count=clicks,
            )
            db.add(url)
            db.commit()
            db.refresh(url)

            url.short_code = encode_id(url.id)
            db.commit()
            db.refresh(url)

            # spread click events across the days between creation and now
            for _ in range(clicks):
                offset_days = random.randint(0, days_ago)
                clicked_at = created_at + timedelta(days=offset_days, minutes=random.randint(0, 500))
                if clicked_at > now:
                    clicked_at = now
                db.add(models.ClickEvent(url_id=url.id, clicked_at=clicked_at))
                url.last_accessed_at = max(url.last_accessed_at or clicked_at, clicked_at)
            db.commit()

        print(f"Seeded {len(SEED_URLS)} URLs into {DB_PATH}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
