# Groningen Housing Scraper & Auto-Responder

A full-stack web application that aggregates rental listings from 25+ Groningen housing platforms, displays them in a unified dashboard, and automates the application process with AI-generated motivation letters.

## Features

- **Unified Listing Feed** — Scrapes 25 housing sites and aggregates results into a single searchable dashboard
- **AI Motivation Letters** — Generates personalized application letters using OpenAI or local Ollama (Llama 3)
- **Auto-Responder** — Automatically sends responses to listings matching your criteria via email
- **Criteria Matching** — Define multiple search profiles with price range, size, type, keywords, and more
- **Real-Time Notifications** — Get alerts via Email or Telegram when new matches appear
- **Listing Scoring** — AI scores each listing 0–100 based on match quality with a brief summary
- **Per-Source Management** — Enable/disable sources, set scrape intervals, trigger manual scrapes
- **History & Export** — Full log of scrapes and responses, exportable as CSV or JSON

## Scraping Targets

### Tier 1 — Public (No Auth Required)

| Site | Type |
|------|------|
| Pararius | Apartments & studios |
| Huurwoningen | Rental properties |
| Funda | Housing (JS-rendered) |
| RentHunter | Studios |
| DirectWonen | Studios |
| Stekkies | Studios |
| Rentbird | Studios |
| 123Wonen | Studios |
| HousingMatchers | Studios |
| Kamer.nl | Rental properties |
| Gruno Verhuur | Rental properties |
| DC Wonen | Rental properties |
| Rotsvast Groningen | Rental properties |
| DVW Vastgoed | Rental properties |
| Verhuurmakelaars Groningen | Rental properties |
| Campus Groningen | Studios |
| Solide Verhuur | Rental properties |
| StudioGroningen | Studios |
| Van der Meulen Makelaars | Rental properties |
| Nijestee | Social housing |
| Lefier | Social housing |
| De Huismeesters | Social housing |

### Tier 2 — Requires Account

| Site | Notes |
|------|-------|
| Kamernet | Login required for contact; Playwright session support |
| Rent.nl | Subscription-based alerts |
| SSH | Student housing; account required to apply |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.12, FastAPI, SQLAlchemy, APScheduler |
| Frontend | React 18, Vite, TailwindCSS |
| Database | SQLite (via SQLAlchemy async) |
| Scraping | httpx, BeautifulSoup4, Playwright (JS-heavy sites) |
| AI | OpenAI API or Ollama (local Llama 3) |
| Auth | JWT (single-user, self-hosted) |
| Notifications | SMTP email, Telegram Bot API |
| Encryption | Fernet symmetric encryption for stored credentials |
| Deployment | Docker Compose (backend + frontend + Nginx) |

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
cp .env.example .env
# Edit .env with your settings (optional: AI keys, SMTP, Telegram)
docker compose up --build
```

Open `http://localhost:3000`.

### Option 2: Local Development

**Backend:**

```bash
pip install -r requirements.txt
playwright install chromium
uvicorn backend.main:app --reload --port 8000
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies API requests to the backend.

## First-Time Setup

1. Open the app in your browser
2. Set a password on the login screen (stored as a bcrypt hash)
3. Go to **Profile** and fill in your personal details (used for AI letter generation)
4. Optionally configure SMTP and/or Telegram for notifications
5. Go to **Sources** and click "Scrape Now" on a source to populate listings
6. Go to **Criteria** to define your search preferences
7. Enable auto-respond per criteria profile if desired

## Configuration

All settings are in `.env`:

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | JWT signing key |
| `DATABASE_URL` | SQLite database path |
| `SCRAPE_INTERVAL_MINUTES` | Default scrape interval |
| `OPENAI_API_KEY` | OpenAI key for AI features |
| `OPENAI_MODEL` | Model name (default: `gpt-4o-mini`) |
| `OLLAMA_BASE_URL` | Ollama endpoint for local AI |
| `OLLAMA_MODEL` | Ollama model name |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` | Email settings |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Telegram notification settings |
| `ENCRYPTION_KEY` | Fernet key (auto-generated if empty) |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Local JWT authentication |
| `GET` | `/api/listings` | Paginated listings with filters |
| `GET` | `/api/listings/{id}` | Single listing detail |
| `PATCH` | `/api/listings/{id}/status` | Update listing status |
| `GET` | `/api/listings/stats` | Dashboard statistics |
| `GET` | `/api/sources` | All scraper sources |
| `POST` | `/api/sources/{id}/scrape` | Trigger immediate scrape |
| `PATCH` | `/api/sources/{id}` | Update source settings |
| `GET` | `/api/criteria` | All criteria profiles |
| `POST` | `/api/criteria` | Create criteria profile |
| `PUT` | `/api/criteria/{id}` | Update criteria profile |
| `DELETE` | `/api/criteria/{id}` | Delete criteria profile |
| `POST` | `/api/criteria/{id}/preview` | Preview matching listings |
| `POST` | `/api/ai/generate-letter` | Generate motivation letter |
| `POST` | `/api/ai/score-listing` | AI score + summary |
| `GET` | `/api/profile` | User profile |
| `PUT` | `/api/profile` | Update profile |
| `GET` | `/api/notifications` | Notification settings |
| `PUT` | `/api/notifications` | Update notification settings |
| `GET` | `/api/history` | Response + scrape history |
| `GET` | `/api/history/export` | Export history (CSV/JSON) |

## Frontend Pages

| Page | Path | Description |
|------|------|-------------|
| Dashboard | `/` | Stats cards, price range, recent listings |
| Listings | `/listings` | Filterable grid/list view with status management |
| Criteria | `/criteria` | Search profiles with auto-responder config |
| Respond | `/respond` | AI letter generator with tone/length controls |
| Sources | `/sources` | Scraper management with per-source controls |
| Profile | `/profile` | Personal info, SMTP, Telegram, AI provider settings |
| Notifications | `/notifications` | Alert triggers, channels, quiet hours, daily digest |
| History | `/history` | Scrape and response logs with export |

## AI Features

- **Motivation Letter Generation** — Select a listing, pick a tone (Professional / Friendly / Student / Expat) and length (Short / Standard / Detailed), then generate a personalized letter. Auto-detects Dutch or English from the listing description.
- **Listing Scoring** — Each listing can be scored 0–100 based on how well it matches your profile and criteria. Scores appear as badges on listing cards.
- **Configurable Provider** — Use OpenAI (cloud) or Ollama (local, fully offline).

## Security

- All credentials (site passwords, API keys, SMTP passwords) are encrypted at rest using Fernet symmetric encryption
- Single-user local JWT auth with configurable session timeout
- No data sent to any third party except AI provider API calls (opt-in) and your configured SMTP server
- All data stored locally in SQLite
- Option to run fully offline with Ollama

## Project Structure

```
backend/
├── main.py              # FastAPI application + all endpoints
├── database.py          # Async SQLAlchemy setup
├── crypto.py            # Fernet encryption
├── scheduler.py         # APScheduler scrape orchestration
├── models/
│   ├── listing.py       # Listing ORM model
│   ├── criteria.py      # Criteria profile model
│   ├── profile.py       # User profile model
│   └── source.py        # Source config + history models
├── scrapers/
│   ├── base.py          # Abstract base scraper
│   ├── pararius.py      # Tier 1 scrapers (22 files)
│   ├── kamernet.py      # Tier 2 scraper with login
│   └── ...
└── services/
    ├── ai_service.py    # Letter generation + scoring
    ├── matcher.py       # Criteria matching logic
    ├── responder.py     # Auto-response dispatch
    └── notifier.py      # Email + Telegram notifications

frontend/
├── src/
│   ├── App.jsx          # Router + auth + layout
│   ├── api.js           # Axios instance with auth interceptor
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Listings.jsx
│   │   ├── Criteria.jsx
│   │   ├── Respond.jsx
│   │   ├── Sources.jsx
│   │   ├── Profile.jsx
│   │   ├── Notifications.jsx
│   │   └── History.jsx
│   └── index.css        # TailwindCSS styles
├── vite.config.js
├── tailwind.config.js
└── nginx.conf           # Production reverse proxy config
```

## License

MIT
