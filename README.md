# Easy URL Shortener

Full-stack URL shortener for the assessment - paste a long URL, get a
short one, track clicks on it. Tried to match the mockup UI as closely
as I could.

**Author:** Libin V
**GitHub:** github.com/LIBIN004
**Repo:** https://github.com/LIBIN004/easy-url-shortener

## What it does

- Enter a URL, hit Shorten, get a short link back
- Recent URLs table shows everything shortened so far (short link,
  created date, clicks, visit/copy buttons, analytics button)
- Visiting a short link redirects to the original + increments click count
- Stats section at the bottom - clicks and new URLs per day, last 11 days
- Analytics modal per URL - total clicks, created/last used dates, small
  chart of clicks by day

## Stack

- Frontend: React + TypeScript, Vite, Recharts for charts
- Backend: Python, FastAPI, SQLAlchemy
- DB: SQLite (just a file, `backend/app.db`)
- Tests: pytest (backend), Vitest + RTL (frontend)

Assessment allowed Python or Java for backend, went with Python/FastAPI
since it's faster to set up than Spring Boot and I didn't need anything
Java-specific for this. Same API either way.

## Structure

```
repo/
  backend/
    app/                 # FastAPI - models, schemas, routes
    tests/
    test-results/
    seed.py               # loads sample data
    requirements.txt
  frontend/
    src/
      api/
      components/
      *.test.tsx
    test-results/
  screenshots/
  README.md
```

## Requirements

- Python 3.10+
- Node 18+ / npm

## Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\Activate.ps1
pip install -r requirements.txt
python seed.py                  # loads 10 sample URLs
uvicorn app.main:app --reload --port 8000
```

API docs at `http://localhost:8000/docs`.

### Endpoints

| Method | Path                          | What it does                        |
|--------|-------------------------------|--------------------------------------|
| POST   | `/api/urls`                   | Create short URL                     |
| GET    | `/api/urls?page=&page_size=`  | List URLs, paginated                 |
| GET    | `/api/urls/count`             | Total count (for pagination)         |
| GET    | `/api/urls/{id}/analytics`    | Analytics for one URL                |
| GET    | `/api/stats?days=`            | Chart data                           |
| GET    | `/{shortCode}`                | Redirect + increment click count     |

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Backend URL comes from
`VITE_API_BASE_URL` in `.env`, defaults to `http://localhost:8000`.

`npm run build` for production build.

## Seed data

```bash
cd backend
python seed.py
```

Resets `app.db` and loads 10 URLs with dates spread over ~11 days and
different click counts so the chart isn't empty. Can re-run anytime.

## Tests

Backend (16 tests - creation, validation, redirect/click increment,
pagination, analytics, 404s):

```bash
cd backend
venv\Scripts\Activate.ps1
pytest tests/ -v
```

Frontend (16 tests - form validation, table, pagination, app integration):

```bash
cd frontend
npm test
```

Both all pass, output saved under each `test-results/` folder.

## Screenshots

Recent URLs table:

![App main view](screenshots/app-main.png)

Full page view - table, pagination, and the statistics chart together:

![Full page view with stats chart](screenshots/app-full-page.png)

Shortened a real URL, shows up in the table right away:

![Shortened result](screenshots/app-shortened-result.png)

Analytics modal:

![Analytics modal](screenshots/analytics-modal.png)

Backend tests passing:

![Backend tests](screenshots/backend-tests-passing.png)

## Notes / tradeoffs

- Python over Java - just faster for a scoped exercise like this
- Short codes are base64 of the row id (id 1 -> MQ==), unique for free,
  no collision handling needed
- No login/auth - mockup says analytics are public, so didn't add users
- Stats window is 11 days to match the mockup, configurable via `days=`
- Icons are plain glyphs, skipped an icon library for this

## Time spent

~4-5 hours - backend + tests, matching the frontend to the mockup,
and testing everything locally end to end.