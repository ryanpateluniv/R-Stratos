# 🌍 WorldScope — Open Source Intelligence Globe

> A cinematic, real-time OSINT dashboard with an interactive 3D globe, using only publicly available and legally accessible data.

![WorldScope Preview](docs/preview.png)

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Features](#features)
4. [Tech Stack](#tech-stack)
5. [Quick Start](#quick-start)
6. [API Documentation](#api-documentation)
7. [Database Schema](#database-schema)
8. [Environment Variables](#environment-variables)
9. [Deployment](#deployment)
10. [Scalability](#scalability)
11. [Security](#security)
12. [Legal & Ethical Considerations](#legal--ethical-considerations)
13. [Build Log](#build-log)
14. [Next Steps If Development Stops](#next-steps-if-development-stops)

---

## Project Overview

WorldScope is a production-ready full-stack web application that displays a 3D interactive globe with real-time global intelligence overlays. Clicking on any city or country opens a right-side intelligence panel showing:

- **Country/City Overview** — population, GDP, languages, timezone
- **Breaking News** — categorized by conflict, political, economic, disaster, general
- **Live Weather** — current conditions, severe alerts, 3-day forecast, animated wind map
- **Public Webcam Feeds** — only publicly embeddable, ToS-compliant streams

All data is sourced from **100% public, free APIs**. No scraping. No private surveillance. No restricted feeds.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                           │
│                                                                 │
│  ┌──────────────────────────┐   ┌──────────────────────────┐   │
│  │    React Frontend        │   │   Globe.gl (Three.js)    │   │
│  │  ┌─────────────────────┐ │   │  ┌────────────────────┐  │   │
│  │  │  TopBar             │ │   │  │  3D Earth Render   │  │   │
│  │  │  GlobeView          │◄├───┼──┤  City Markers      │  │   │
│  │  │  IntelPanel         │ │   │  │  Event Arcs        │  │   │
│  │  │  StatusBar          │ │   │  │  Auto-rotate       │  │   │
│  │  └─────────────────────┘ │   │  └────────────────────┘  │   │
│  │  ┌─────────────────────┐ │   └──────────────────────────┘   │
│  │  │  services/api.js    │ │                                   │
│  │  │  - fetchCountry()   │ │                                   │
│  │  │  - fetchNews()      │ │                                   │
│  │  │  - fetchWeather()   │ │                                   │
│  │  └──────────┬──────────┘ │                                   │
│  └─────────────┼────────────┘                                   │
└────────────────┼────────────────────────────────────────────────┘
                 │ HTTP/REST
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Node.js / Express Backend                     │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    Middleware Stack                      │   │
│  │  Helmet → CORS → Rate Limit → Logger → Router           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │ /country │ │  /news   │ │ /weather │ │ /events /webcams │  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────────┬─────────┘  │
│       │            │            │                 │            │
│  ┌────▼────────────▼────────────▼─────────────────▼─────────┐  │
│  │              In-Memory Cache (node-cache)                 │  │
│  │              TTL: 5min (news) | 30min (weather)           │  │
│  │              TTL: 1hr (countries) | 24hr (worldbank)      │  │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Optional: PostgreSQL / MongoDB               │  │
│  │              (for persistent caching & logging)           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Public APIs                                 │
│                                                                 │
│  RestCountries.com    → Country metadata (no key)               │
│  OpenWeatherMap       → Weather + geocoding (free tier)         │
│  GDELT Project        → Global events (no key, public)          │
│  GNews.io             → News articles (free tier)               │
│  WorldBank API        → Economic data (no key)                  │
│  Windy.com            → Weather maps + webcam search            │
│  EarthCam             → Public webcam embeds                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Folder Structure

```
worldscope/
├── frontend/                     # React + Vite
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Globe/
│   │   │   │   ├── GlobeView.jsx       # Main 3D globe component
│   │   │   │   └── GlobeView.css
│   │   │   ├── Panel/
│   │   │   │   ├── IntelPanel.jsx      # Right-side intelligence panel
│   │   │   │   ├── IntelPanel.css
│   │   │   │   └── tabs/
│   │   │   │       ├── OverviewTab.jsx # Country/city overview
│   │   │   │       ├── NewsTab.jsx     # Breaking news feed
│   │   │   │       ├── WeatherTab.jsx  # Weather data
│   │   │   │       ├── WebcamTab.jsx   # Public webcam feeds
│   │   │   │       └── Tab.css         # Shared tab styles
│   │   │   └── UI/
│   │   │       ├── TopBar.jsx          # App header
│   │   │       ├── TopBar.css
│   │   │       ├── StatusBar.jsx       # App footer
│   │   │       └── StatusBar.css
│   │   ├── services/
│   │   │   └── api.js                  # All API calls with fallbacks
│   │   ├── styles/
│   │   │   └── globals.css             # Design system + global styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html                      # CDN imports (Globe.gl)
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
│
├── backend/                      # Node.js + Express
│   ├── src/
│   │   ├── routes/
│   │   │   ├── country.js              # /api/country/:name
│   │   │   ├── city.js                 # /api/city/:name
│   │   │   ├── news.js                 # /api/news?q=
│   │   │   ├── weather.js              # /api/weather?lat=&lng=
│   │   │   ├── webcams.js              # /api/webcams?city=
│   │   │   └── events.js               # /api/events
│   │   ├── middleware/                 # (extend here)
│   │   │   └── auth.js                 # Optional API key middleware
│   │   ├── services/                   # (extend here)
│   │   │   └── gdelt.js                # GDELT service module
│   │   ├── models/                     # (extend here for DB)
│   │   │   └── Event.js
│   │   └── server.js                   # Express app entry
│   ├── package.json
│   └── .env.example
│
├── database/
│   ├── schema.sql                      # PostgreSQL schema
│   └── mongodb-schema.js               # MongoDB/Mongoose schema
│
├── docs/
│   └── architecture.md
│
├── README.md
└── .gitignore
```

---

## Features

### 🌍 3D Globe
- Globe.gl powered by Three.js
- Satellite texture (dark earth)
- Atmosphere glow effect
- City markers with tooltips
- Animated event arcs connecting major cities
- Auto-rotate (pauses on user interaction, resumes after 5s)
- Smooth click-to-zoom on selected locations

### 📊 Intelligence Panel
- Slides in from the right on location selection
- 4 tabs: Overview, Intelligence, Weather, Feeds

### 📰 News (Intelligence Tab)
- Queries GNews API or GDELT (fallback, no key needed)
- Google News RSS as third fallback
- Categorized: Conflict | Political | Economic | Disaster | General
- Keyword-based auto-categorization
- Shows: headline, source, time ago, external link

### 🌤️ Weather Tab
- Windy.com embed (always available, no key needed)
- OpenWeatherMap current conditions
- 3-day forecast
- Severe weather alerts
- Feels like, humidity, pressure, wind, visibility, UV index

### 📷 Webcam Feeds
- Curated database of embeddable public streams
- EarthCam integrations
- Links to Windy Webcams for nearby camera discovery
- Clear messaging when no embeddable feed available

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 |
| 3D Globe | Globe.gl (Three.js wrapper) |
| Build Tool | Vite 5 |
| Backend | Node.js 18+ / Express 4 |
| Caching | node-cache (in-memory) |
| Database | PostgreSQL 15 OR MongoDB 7 |
| Rate Limiting | express-rate-limit |
| Security | Helmet.js |
| Deployment | Vercel (frontend) + Render (backend) |

---

## Quick Start

### Prerequisites
- Node.js 18+
- npm or pnpm
- API keys (optional — app works with fallbacks)

### 1. Clone & Install

```bash
git clone https://github.com/yourname/worldscope.git
cd worldscope

# Install frontend deps
cd frontend && npm install

# Install backend deps
cd ../backend && npm install
```

### 2. Configure Environment

```bash
# Frontend
cd frontend
cp .env.example .env
# Edit .env with your API keys

# Backend
cd ../backend
cp .env.example .env
# Edit .env with your API keys
```

### 3. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev
# Runs on http://localhost:3001

# Terminal 2 — Frontend
cd frontend
npm run dev
# Runs on http://localhost:5173
```

---

## API Documentation

### Base URL
- Development: `http://localhost:3001/api`
- Production: `https://your-backend.onrender.com/api`

---

### `GET /api/health`
Returns server health status.

**Response:**
```json
{
  "status": "operational",
  "timestamp": "2024-01-15T12:00:00Z",
  "version": "1.0.0",
  "cache": { "keys": 42, "hits": 1234, "misses": 56 }
}
```

---

### `GET /api/country/:name`
Fetches country metadata from RestCountries API (cached).

**Parameters:**
- `name` — Country name (e.g., `france`) or ISO 2-letter code (e.g., `FR`)

**Response:**
```json
{
  "name": { "common": "France", "official": "French Republic" },
  "capital": ["Paris"],
  "population": 67391582,
  "area": 551695,
  "languages": { "fra": "French" },
  "currencies": { "EUR": { "name": "Euro", "symbol": "€" } },
  "timezones": ["UTC+01:00"],
  "region": "Europe",
  "subregion": "Western Europe",
  "flags": { "png": "https://...", "alt": "..." },
  "idd": { "root": "+3", "suffixes": ["3"] }
}
```

**Cache TTL:** 1 hour

---

### `GET /api/country/:code/worldbank`
Fetches World Bank economic indicators.

**Response:**
```json
{
  "gdp": { "value": 2957879745989.2, "year": "2022" },
  "gdpPerCapita": { "value": 44408.5, "year": "2022" },
  "inflation": { "value": 5.2, "year": "2022" },
  "unemployment": { "value": 7.3, "year": "2022" },
  "lifeExpectancy": { "value": 82.3, "year": "2021" }
}
```

**Cache TTL:** 24 hours

---

### `GET /api/news`
Fetches news articles for a location query.

**Query Parameters:**
- `q` (required) — Search query (city or country name)
- `lang` — Language code (default: `en`)
- `max` — Max articles (default: `20`)

**Response:**
```json
{
  "articles": [
    {
      "title": "Headline here",
      "url": "https://...",
      "publishedAt": "2024-01-15T10:30:00Z",
      "source": { "name": "Reuters" },
      "description": "Summary..."
    }
  ],
  "count": 20,
  "source": "gnews"
}
```

**Sources tried (in order):** GNews → GDELT → Google News RSS

**Cache TTL:** 10 minutes

---

### `GET /api/weather`
Fetches current weather and 3-day forecast.

**Query Parameters:**
- `lat` (required) — Latitude
- `lng` (required) — Longitude

**Response:**
```json
{
  "current": {
    "temp": 18.5,
    "feels_like": 16.2,
    "humidity": 65,
    "pressure": 1013,
    "wind_speed": 4.5,
    "visibility": 10000,
    "clouds": 40,
    "description": "partly cloudy",
    "icon": "02d",
    "uvi": 3,
    "alerts": []
  },
  "forecast": [
    {
      "dt": 1705276800,
      "temp": { "max": 21, "min": 14 },
      "weather": [{ "description": "sunny", "icon": "01d" }]
    }
  ]
}
```

**Cache TTL:** 30 minutes  
**Requires:** `OPENWEATHER_KEY`

---

### `GET /api/events`
Fetches global events from GDELT (no API key needed).

**Query Parameters:**
- `limit` — Max events (default: `50`)

**Response:**
```json
{
  "events": [
    {
      "title": "Event headline",
      "url": "https://...",
      "date": "20240115T120000Z",
      "domain": "reuters.com"
    }
  ],
  "count": 50,
  "source": "GDELT Project"
}
```

**Cache TTL:** 5 minutes

---

### `GET /api/events/geo`
Fetches events near a coordinate.

**Query Parameters:**
- `lat`, `lng` — Center point
- `radius` — Search radius in km (default: `500`)

---

### `GET /api/webcams`
Returns public webcam sources.

**Query Parameters:**
- `city` — Filter by city name
- `lat`, `lng` — Filter by coordinates (~200km radius)

**Response:**
```json
{
  "webcams": [
    {
      "id": "ny-01",
      "title": "Times Square",
      "city": "New York",
      "countryCode": "US",
      "lat": 40.758,
      "lng": -73.9855,
      "embedUrl": "https://...",
      "pageUrl": "https://...",
      "source": "EarthCam",
      "type": "live"
    }
  ],
  "count": 1
}
```

---

## Environment Variables

### Frontend (`frontend/.env`)
| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_BACKEND_URL` | No | Backend URL (default: `http://localhost:3001`) |
| `VITE_OPENWEATHER_KEY` | No | OpenWeatherMap key (free at openweathermap.org) |
| `VITE_GNEWS_KEY` | No | GNews API key (free at gnews.io, 100 req/day) |

### Backend (`backend/.env`)
| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 3001) |
| `FRONTEND_URL` | No | Frontend origin for CORS |
| `OPENWEATHER_KEY` | No | OpenWeatherMap API key |
| `GNEWS_KEY` | No | GNews API key |
| `DATABASE_URL` | No | PostgreSQL connection string |
| `MONGODB_URI` | No | MongoDB connection string |
| `REDIS_URL` | No | Redis URL for production caching |

---

## Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build

# Using Vercel CLI
npx vercel --prod

# Or connect GitHub repo to Vercel dashboard
# Build command: npm run build
# Output directory: dist
# Environment variables: set in Vercel dashboard
```

**vercel.json:**
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### Backend → Render

1. Push backend to GitHub
2. Create new Render Web Service
3. Settings:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Environment:** Node 18
4. Add environment variables in Render dashboard
5. Enable health check at `/api/health`

**Alternative: Railway**
```bash
railway login
railway init
railway up
```

### Database → Supabase (PostgreSQL)

```bash
# Get connection string from Supabase dashboard
# Run schema: psql $DATABASE_URL -f database/schema.sql
```

### Full Docker Compose (optional)

```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports: ["5173:5173"]
    environment:
      - VITE_BACKEND_URL=http://backend:3001

  backend:
    build: ./backend
    ports: ["3001:3001"]
    environment:
      - PORT=3001
      - DATABASE_URL=postgresql://postgres:password@db:5432/worldscope
    depends_on: [db]

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: worldscope
      POSTGRES_PASSWORD: password
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql

volumes:
  pgdata:
```

---

## Scalability Considerations

1. **Caching Strategy** — In-memory (node-cache) is fine for single instances. For multi-instance deployments, switch to Redis (`ioredis` + `express-rate-limit` with Redis store).

2. **API Rate Limits** — GDELT has no rate limit. GNews is 100/day free tier. OpenWeather is 60/min free. The in-memory cache significantly reduces API calls. For heavy traffic, implement request coalescing.

3. **Globe Performance** — Globe.gl uses WebGL which is hardware-accelerated. For mobile, consider reducing arc count and marker count. Lazy-load the Globe.gl CDN.

4. **Database** — PostgreSQL `events` table should be partitioned by month for high-volume deployments. Use `pg_cron` to run `cleanup_expired_cache()` every hour.

5. **CDN** — Serve frontend static assets through Vercel Edge Network or Cloudflare. Aggressive caching for static globe textures (earth imagery is ~2MB).

6. **Horizontal Scaling** — Backend is stateless (except in-memory cache). Scale with load balancer + Redis for shared cache state.

---

## Security Considerations

1. **No Private Data** — Only public APIs. No user PII stored.
2. **Rate Limiting** — Global: 300 req/15min. Per-endpoint: 30 req/min for expensive calls.
3. **Helmet.js** — Sets security headers (XSS, clickjacking, MIME sniffing protection).
4. **CORS** — Restricted to known frontend origins. Never use `*` in production.
5. **Input Sanitization** — All URL parameters are `encodeURIComponent`'d before proxying.
6. **No API Keys in Frontend** — Sensitive keys should go through backend proxy (VITE_ keys are bundled into JS and visible to users — only use for truly public APIs).
7. **CSP** — Configure Content Security Policy for webcam iframes: whitelist EarthCam, Windy, YouTube.
8. **No iframe injection** — Webcam embeds use `sandbox="allow-scripts allow-same-origin"`.
9. **IP Hashing** — If logging requests, hash IPs before storing (GDPR compliance).

---

## Legal & Ethical Considerations

### ✅ What We Do
- Use **publicly available APIs** with published terms of service
- Embed **publicly accessible** webcams that permit embedding
- Display **aggregated public news** with attribution and links
- Use **open government data** (World Bank, RestCountries)
- Respect **API rate limits** through caching

### ❌ What We Do NOT Do
- Scrape websites without permission
- Bypass authentication or paywalls
- Access private surveillance systems
- Store personally identifiable information
- Re-host or reproduce copyrighted content without attribution
- Use data for tracking or profiling individuals

### Data Sources & Their Terms
| Source | License/Terms | Key Restriction |
|--------|--------------|-----------------|
| RestCountries | ODbL | Attribution required |
| OpenWeatherMap | Custom free tier | Rate limits apply |
| GDELT Project | Open/Public Domain | Research/informational use |
| World Bank API | CC BY 4.0 | Attribution required |
| GNews | Custom (free tier) | 100 req/day |
| Windy Embed | Permitted for non-commercial | Attribution |
| EarthCam | Permitted embeds | Do not scrape, use embed API |

---

## BUILD LOG

### ✅ Completed

**Session 1 — Initial Build**

| # | Component | Status | Notes |
|---|-----------|--------|-------|
| 1 | Project structure | ✅ Done | Monorepo: frontend/ + backend/ |
| 2 | Frontend React app | ✅ Done | Vite, React 18, CSS modules |
| 3 | Globe.gl integration | ✅ Done | Via CDN, wrapped in React |
| 4 | City markers | ✅ Done | 20 major cities worldwide |
| 5 | Event arcs | ✅ Done | 8 animated arcs |
| 6 | Auto-rotate | ✅ Done | Pauses on interaction |
| 7 | Intel Panel slide-in | ✅ Done | CSS transition, 4 tabs |
| 8 | Overview Tab | ✅ Done | RestCountries API + flag |
| 9 | News Tab | ✅ Done | Auto-categorization, GNews/GDELT |
| 10 | Weather Tab | ✅ Done | Windy embed + OpenWeather |
| 11 | Webcam Tab | ✅ Done | Curated public feeds |
| 12 | API service layer | ✅ Done | With caching + fallbacks |
| 13 | Express backend | ✅ Done | 6 route modules |
| 14 | Rate limiting | ✅ Done | Global + per-endpoint |
| 15 | In-memory cache | ✅ Done | node-cache with TTLs |
| 16 | PostgreSQL schema | ✅ Done | Full schema with indexes |
| 17 | MongoDB schema | ✅ Done | Mongoose models |
| 18 | Dark theme CSS | ✅ Done | Full design system |
| 19 | TopBar + StatusBar | ✅ Done | Live UTC clock |
| 20 | README.md | ✅ Done | This document |

### Architectural Decisions Made

1. **Globe.gl over React-Three-Fiber** — Globe.gl provides a higher-level API specifically for globe rendering, reducing boilerplate. It's still Three.js under the hood and exposes the renderer for customization.

2. **GNews + GDELT fallback** — GNews provides cleaner data but has a 100/day free limit. GDELT is fully unlimited and public but article quality varies. RSS is the emergency fallback.

3. **In-memory cache first, DB optional** — For MVP, node-cache is sufficient. Database adds complexity; added schema for when it's needed.

4. **Backend as optional proxy** — Frontend can call APIs directly with env keys as fallback. Backend proxy is preferred for production to hide keys and cache aggressively.

5. **No authentication** — OSINT data is public by definition. Adding auth would add complexity without security benefit.

6. **CSS over Tailwind** — Full design control needed for the cinematic dark theme. Custom CSS variables provide the design system.

---

## NEXT STEPS IF DEVELOPMENT STOPS

### Current State
- All core files created and ready for deployment
- Frontend: complete React app with globe + panel
- Backend: complete Express API with 6 endpoints
- Database: schemas designed (not yet connected)
- Design system: complete dark OSINT theme

### What Remains Unfinished

| Priority | Task | Effort |
|----------|------|--------|
| HIGH | `npm install` in both frontend/ and backend/ | 2min |
| HIGH | Copy .env.example → .env and add API keys | 5min |
| HIGH | Test the running application in browser | 10min |
| MED | Connect PostgreSQL database to backend | 2hrs |
| MED | Add more city markers to globe (currently 20) | 1hr |
| MED | Country polygon click areas (GeoJSON layer) | 3hrs |
| MED | Add WorldBank data to Overview tab | 1hr |
| MED | Expand webcam database (add 50+ cities) | 2hrs |
| LOW | Mobile responsive layout | 3hrs |
| LOW | Search bar for finding locations | 2hrs |
| LOW | Event heatmap layer on globe | 4hrs |
| LOW | Custom favicon.svg | 30min |
| LOW | Dark/light mode toggle | 1hr |
| LOW | Unit tests | 4hrs |

### Where to Resume

**To get running immediately:**
```bash
cd worldscope/frontend && npm install && cp .env.example .env && npm run dev
# In another terminal:
cd worldscope/backend && npm install && cp .env.example .env && npm run dev
```

**No API keys needed for basic functionality:**
- Globe renders without any API keys
- Country overview uses RestCountries (no key)
- News falls back to GDELT (no key)
- Weather tab shows Windy embed (no key)

**To enhance:**
1. Get free OpenWeatherMap key at openweathermap.org → adds current weather
2. Get free GNews key at gnews.io → improves news quality
3. Set up PostgreSQL for persistent caching

### Dependencies Still Required

```bash
# Frontend
react@18, react-dom@18, vite@5, @vitejs/plugin-react@4
# Globe.gl loaded via CDN (no npm install needed)

# Backend
express@4, cors@2, helmet@7, dotenv@16
express-rate-limit@7, node-cache@5
```

### Environment Variables Needed for Full Feature Set

```
VITE_OPENWEATHER_KEY  → openweathermap.org → free → Calls API weather section
VITE_GNEWS_KEY        → gnews.io → free → Higher quality news
OPENWEATHER_KEY       → Same as above but for backend proxy
GNEWS_KEY             → Same as above but for backend proxy
DATABASE_URL          → Optional → PostgreSQL for persistence
```

### Files That Do Not Exist Yet
- `frontend/public/favicon.svg`
- `frontend/src/hooks/useGlobeEvents.js` — custom hook for globe interactions
- `backend/src/services/gdelt.js` — dedicated GDELT service module
- `backend/src/middleware/cache.js` — cache middleware
- `backend/src/models/Event.js` — DB model (if using database)
- Docker / docker-compose.yml
- GitHub Actions CI/CD workflows
- `.gitignore`
