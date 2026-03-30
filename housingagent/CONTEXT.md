# Project Context — Groningen Housing Scraper & Auto-Responder

## Original Brief

Build a full-stack web application that aggregates rental listings (studios & apartments) from all major Groningen housing platforms, displays them in a unified personal dashboard, and automates the application process with AI-assisted features. The app should be self-hosted, free to run, and fully configurable through a web UI.

---

## Tech Stack (As Specified)

- **Backend:** Python (FastAPI) + Playwright/Scrapy for scraping
- **Frontend:** React (Vite) + TailwindCSS
- **Database:** SQLite (via SQLAlchemy) for listings, credentials, config, and history
- **Task Queue:** APScheduler for scheduled scraping jobs
- **AI Integration:** OpenAI API (or local Ollama with Llama 3) for letter generation and listing analysis
- **Auth:** Simple local JWT-based login (single user, self-hosted)
- **Notifications:** Email (SMTP) and/or Telegram Bot for real-time alerts

---

## Scraping Targets — Full List

### Tier 1 — Public / No Auth Required

| Site | URL | Method |
|------|-----|--------|
| Pararius | https://www.pararius.com/apartments/groningen | HTML scrape |
| Huurwoningen.nl | https://www.huurwoningen.nl/in/groningen/ | HTML scrape |
| Funda | https://www.funda.nl/huur/groningen | HTML scrape + JS render |
| RentHunter | https://renthunter.nl/rent/groningen/studio | HTML scrape |
| DirectWonen | https://directwonen.nl/en/studio-for-rent/groningen | HTML scrape |
| Stekkies | https://www.stekkies.com/en/for-rent/studios/groningen/ | HTML scrape |
| Rentbird | https://rentbird.nl/en/apartments/provincie-groningen/studios | HTML scrape |
| 123Wonen | https://www.123wonen.nl/studio-verhuur-groningen | HTML scrape |
| HousingMatchers | https://housingmatchers.nl/te-huur/groningen/studios | HTML scrape |
| Kamer.nl | https://www.kamer.nl/huren/groningen/ | HTML scrape |
| Gruno Verhuur | https://www.grunoverhuur.nl | HTML scrape |
| DC Wonen | https://dcwonen.nl/verhuur | HTML scrape |
| Rotsvast Groningen | https://www.rotsvast.nl/vestigingen/groningen/ | HTML scrape |
| DVW Vastgoed | https://www.dvwvastgoed.nl | HTML scrape |
| Verhuurmakelaars Groningen | https://www.verhuurmakelaarsgroningen.nl | HTML scrape |
| Campus Groningen | https://www.campusgroningen.com/huren-groningen/studio-huren-groningen | HTML scrape |
| Solide Verhuur | https://solideverhuur.nl | HTML scrape |
| StudioGroningen.nl | https://www.studiogroningen.nl | HTML scrape |
| Van der Meulen Makelaars | https://www.vandermeulenmakelaars.nl | HTML scrape |
| Nijestee | https://www.nijestee.nl | HTML scrape |
| Lefier | https://www.lefier.nl | HTML scrape |
| De Huismeesters | https://groningenhuurt.mijndak.nl | HTML scrape |

### Tier 2 — Requires Account / Registration

| Site | URL | Notes |
|------|-----|-------|
| Kamernet | https://kamernet.nl/en/for-rent/studio-groningen | Login required to contact landlords |
| Rent.nl | https://www.rent.nl/en/studio/groningen/ | Subscription-based alerts |
| SSH (SSHxl) | https://www.sshxl.nl/en/cities/groningen | Account required to apply |
| Groningen Huurt | https://groningenhuurt.mijndak.nl | Registration + fee; account-based |

### Tier 3 — Playwright (JS-Heavy Sites)

Use headless Playwright for sites that require JavaScript rendering (Funda, Groningen Huurt, Kamernet). Respect `robots.txt` and add per-domain rate limiting (min 3-5s between requests per domain).

---

## Data Model — Unified Listing Schema

```
Listing:
  id: str (hash of url)
  source: str              # e.g. "Pararius", "Gruno Verhuur"
  title: str
  url: str
  address: str
  neighborhood: str
  city: str = "Groningen"
  type: enum               # studio | apartment | room | house
  price_month: float
  utilities_included: bool
  size_m2: float | None
  rooms: int | None
  furnished: enum          # furnished | upholstered | unfurnished
  available_from: date | None
  images: list[str]
  description: str
  contact_email: str | None
  contact_phone: str | None
  contact_form_url: str | None
  scraped_at: datetime
  status: enum             # new | seen | applied | rejected | archived
  matched_criteria: bool
  auto_responded: bool
  response_sent_at: datetime | None
  notes: str               # user notes field
```

---

## Frontend Pages & Features — As Specified

### 1. Dashboard (`/`)
- Live feed of all new listings sorted by `scraped_at` DESC
- Summary cards: total listings today, new since last visit, auto-responses sent, sources active
- Mini map (Leaflet.js) with listing pins color-coded by price range
- Quick-filter chips: Studio / Apartment | Furnished / Unfurnished | Price range | Max distance from city center

### 2. Listings Browser (`/listings`)
- Filterable, sortable table/card view (toggle between grid and list)
- Filters: source, type, price min/max, size min/max, furnished status, available from, neighborhood, keywords in description
- Saved filter presets (name and save a filter combination)
- Mark as: Seen / Interested / Applied / Rejected / Archived
- Inline notes per listing
- Direct link to original listing
- Image carousel per listing card
- Duplicate detection: highlight listings that appear on multiple sources

### 3. Criteria & Auto-Responder (`/criteria`)
- Define one or more criteria profiles (e.g. "Main Search", "Backup Budget Search")
- Per profile configure:
  - Type: studio / apartment / both
  - Price: min/max per month
  - Size: min m2
  - Max distance from a set location (e.g. city center or university)
  - Furnished preference
  - Available from date
  - Exclude keywords (e.g. "no pets", "no students")
  - Required keywords (e.g. "balcony", "parking")
  - Sources to include/exclude
- Auto-respond toggle per profile (enable/disable)
- Response method per source: email | contact form | platform message
- Cooldown: don't re-respond to same listing within X hours
- Max auto-responses per day (rate limiter)
- Preview which current listings match this profile

### 4. AI Response Generator (`/respond`)
- Per listing, one-click "Generate Motivation Letter"
- AI prompt uses:
  - Listing title, description, requirements, address
  - User profile (name, income, occupation, living situation, pets, smoker y/n)
  - Tone preference: formal / friendly / concise
  - Language: Dutch / English / auto-detect from listing
- Editable preview of generated letter before sending
- Save letter as template for future similar listings
- Send directly via:
  - Email (SMTP configured by user)
  - Autofill contact form (via Playwright)
  - Copy to clipboard
- Track sent responses in history log

### 5. Credentials & Sources Manager (`/sources`)
- List all scrapers with status: Active / Paused / Error
- Last scraped time and listing count per source
- Per source:
  - Enable/disable toggle
  - Scrape interval (e.g. every 15min / 30min / 1hr / 6hr)
  - Store login credentials (encrypted at rest with Fernet) for auth-required sites
  - Session cookie storage for Playwright-based scrapers
  - Test scrape button (runs once immediately and shows result count)
- Global scrape interval override

### 6. User Profile (`/profile`)
- Personal info used for AI letter generation:
  - Full name
  - Age
  - Occupation / employer
  - Monthly net income
  - Current living situation
  - Reason for moving to / within Groningen
  - Pets (y/n, description)
  - Smoker (y/n)
  - Number of occupants
  - Preferred move-in date
  - Additional notes about yourself
- Email settings (SMTP host, port, from address, password)
- Telegram bot token + chat ID for notifications
- Language preference (NL / EN)
- AI provider settings: OpenAI API key OR Ollama endpoint URL + model name

### 7. Notification Settings (`/notifications`)
- Notify on: new listing matching criteria / auto-response sent / scrape error / new listing from specific source
- Channels: Email / Telegram / Browser push notification
- Quiet hours (no notifications between X and Y time)
- Daily digest option (one summary email per day)

### 8. History & Logs (`/history`)
- Full log of all auto-responses sent with timestamp, listing, letter used
- Scrape run history with success/error per source
- Export all data as CSV or JSON

---

## AI Features — As Specified

### A. Motivation Letter Generation
- System prompt includes user profile data
- User prompt includes listing details (description, landlord requirements, price, address)
- Auto-detect language from listing description (Dutch or English)
- Generate in matching language by default (overridable)
- Multiple tone presets: Professional / Friendly / Student / Expat
- Regenerate with different tone in one click
- Letter length options: Short (150 words) / Standard (300 words) / Detailed (500 words)

### B. Listing Score / Ranking
- AI scores each listing 0-100 based on match to user criteria and profile
- Show score badge on each listing card
- Sort listings by AI score
- Brief AI summary per listing: "Good match because: price in range, furnished, near city center. Concern: small size (22m2)"

### C. Duplicate / Scam Detection
- Flag listings with suspiciously low prices
- Detect same listing posted on multiple platforms (by address + price matching)
- Warn if listing has no photos, no address, or vague contact info

### D. Description Translation
- Auto-translate Dutch listings to English (and vice versa) using AI
- Toggle per listing

---

## Backend API Endpoints — As Specified

```
GET    /api/listings              - paginated listing feed with filters
GET    /api/listings/{id}         - single listing detail
PATCH  /api/listings/{id}/status  - update listing status
POST   /api/listings/{id}/respond - trigger auto-response for listing
GET    /api/sources               - all scraper sources + status
POST   /api/sources/{id}/scrape   - trigger immediate scrape for one source
GET    /api/criteria              - all criteria profiles
POST   /api/criteria              - create criteria profile
PUT    /api/criteria/{id}         - update criteria profile
DELETE /api/criteria/{id}         - delete criteria profile
POST   /api/ai/generate-letter    - generate motivation letter for listing
POST   /api/ai/score-listing      - get AI score + summary for listing
GET    /api/history               - response + scrape history
GET    /api/notifications         - notification settings
PUT    /api/notifications         - update notification settings
GET    /api/profile               - user profile
PUT    /api/profile               - update user profile
POST   /api/auth/login            - local auth login
```

---

## Background Jobs — As Specified

- **Scrape scheduler:** APScheduler runs per-source scrapers at configured intervals
- **Criteria matcher:** After each scrape run, evaluate all new listings against all active criteria profiles
- **Auto-responder:** For matched listings where auto-respond is enabled and response method is configured, queue a response job
- **Deduplication job:** After each scrape, flag cross-source duplicates
- **Notification dispatcher:** After matcher runs, dispatch notifications for new matches via configured channels

---

## Security & Privacy — As Specified

- All credentials (site passwords, API keys, SMTP passwords) stored encrypted using Fernet symmetric encryption
- Single-user local JWT auth with configurable session timeout
- No data sent to any third-party except: AI provider API calls (opt-in) and SMTP server
- All data stored locally in SQLite
- Option to run fully offline with Ollama (no cloud AI calls)
- `.env` file for secrets; never committed to version control

---

## Docker Setup — As Specified

Provide a `docker-compose.yml` that runs:
- `backend` — FastAPI + APScheduler + Playwright
- `frontend` — Vite React app served via Nginx
- Persistent volume for SQLite database and credential store
- Single `docker compose up` to run the entire app locally

---

## Implementation Notes from Original Spec

1. Each scraper must extend a `BaseScraper` class with methods: `scrape() -> list[Listing]`, `login(credentials) -> bool` (optional), `submit_response(listing, letter) -> bool` (optional)
2. Use `fake_useragent` and randomized delays to avoid IP bans; implement per-domain rate limiting
3. Playwright scrapers should reuse authenticated browser sessions stored as JSON cookie files, re-logging in only when session expires
4. The AI letter generator should fall back gracefully if no API key is configured
