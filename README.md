# Crest — Unified Creator Analytics Dashboard

Crest aggregates analytics from YouTube, TikTok, Instagram, X, and newsletters into a single, beautiful dashboard. Built for solo creators and small agencies who need a unified view of their audience, growth, and content performance.

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, JavaScript, Tailwind CSS, Recharts, TanStack Query, Zustand, React Router |
| **Backend** | Python 3.11+, FastAPI (async), SQLAlchemy + aiosqlite, APScheduler |
| **Database** | SQLite (WAL mode, persistent volume) |
| **Deployment** | Docker & docker-compose |

## Project Structure

```
code/
├── backend/            # FastAPI application
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routers/
│   │   ├── services/
│   │   └── utils/
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/           # React + Vite SPA
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── stores/
│   │   └── main.jsx
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── contract/
│   └── API_CONTRACT.md # Single source of truth for the API surface
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Getting Started

### Option 1 — Docker (recommended)

```bash
cd code
docker-compose up --build
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Health check**: http://localhost:8000/api/health

### Option 2 — Manual (development)

**Backend** (terminal 1):

```bash
cd code/backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend** (terminal 2):

```bash
cd code/frontend
npm install
npm run dev
```

The Vite dev server starts at http://localhost:5173 and proxies API calls to http://localhost:8000.

## Environment Variables

Copy the `.env.example` files and adjust as needed:

```bash
cp code/.env.example code/.env
cp code/backend/.env.example code/backend/.env
cp code/frontend/.env.example code/frontend/.env
```

See each `.env.example` for variable descriptions.

## Demo Credentials

A seeded demo account is available for local development:

| Email | Password |
|---|---|
| `demo@crest.com` | `Demo123!` |

## API Contract

The full API contract is documented in [`contract/API_CONTRACT.md`](contract/API_CONTRACT.md). Both the frontend and backend conform to this specification.

**Key conventions:**
- Base path: `/api` (no version prefix)
- Auth: Bearer JWT in `Authorization` header
- Pagination: `{ items, total, page, page_size }` wrapper (max page_size: 100)
- No trailing slashes on any route
- Frontend reads `VITE_API_URL` for the backend base URL

## Features

- **OAuth Platform Connections** — Connect YouTube, TikTok, Instagram, X, and newsletter accounts
- **Unified Dashboard** — Total audience, KPI cards with period-over-period deltas
- **Per-Platform Trends** — Historical charts for each connected platform
- **Top Content** — Best-performing posts/videos ranked by engagement
- **Goals & Progress** — Set follower/view targets and track progress
- **Multi-Creator Workspaces** — Agency support with admin/member roles
- **Export** — Download reports as PDF or CSV
- **Daily Digest** — Opt-in email summaries of key metrics

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.
