# 🌍 R-Stratos

> A real-time global intelligence dashboard with an interactive 3D globe and location-based insights.

---

## Overview

R-Stratos is a full-stack web application that visualizes global data through an interactive 3D globe interface.

Users can select any city or country to access:

- Location overview (geographic data)
- Live news feed
- Current weather + forecast
- Public webcam feeds
- Real-time global event data

The platform uses publicly available APIs with caching, rate limiting, and secure backend architecture.

---

## Features

### 🌍 Interactive 3D Globe
- WebGL-powered globe visualization
- Clickable city markers
- Smooth transitions and zoom
- Responsive layout

### 📊 Intelligence Panel
Right-side panel with four tabs:

- Overview
- News
- Weather
- Feeds (Webcams)

### 📰 News Integration
- Location-based search
- API fallback support
- Categorized display
- External source links

### 🌤 Weather Data
- Current conditions
- Forecast support
- Cached responses
- Secure API handling

### 📷 Public Webcam Feeds
- Embeddable public streams
- External link fallback
- Expandable viewing

### 🔐 Backend Security
- Rate limiting
- Helmet security headers
- CORS configuration
- Environment-based API keys
- In-memory caching

---

## Tech Stack

**Frontend**
- React
- Vite
- Globe.gl (Three.js-based)
- Custom CSS design system

**Backend**
- Node.js
- Express
- node-cache
- express-rate-limit
- dotenv
- Helmet

**APIs**
- RestCountries
- OpenWeatherMap
- GNews
- GDELT
- Windy
- Public webcam sources

---

## Project Structure

```
frontend/
  src/
  components/
  services/
  styles/
  App.jsx

backend/
  src/
    routes/
    server.js

database/
docs/
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/r-stratos.git
cd r-stratos
```

### 2. Install Dependencies

Frontend:
```bash
cd frontend
npm install
```

Backend:
```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Copy example files:

```bash
cp .env.example .env
```

Add required API keys if needed.

### 4. Run the Application

Backend:
```bash
npm run dev
```

Frontend:
```bash
npm run dev
```

---

## API Endpoints

- `GET /api/health`
- `GET /api/country/:name`
- `GET /api/news?q=`
- `GET /api/weather?lat=&lng=`
- `GET /api/events`
- `GET /api/webcams?city=`

All endpoints include caching and rate limiting.

---

## Deployment

Frontend:
- Vercel
- Netlify

Backend:
- Render
- Railway
- Any Node-compatible hosting

Environment variables must be configured in the deployment dashboard.

---

## Security & Ethics

- Uses only publicly available data
- No scraping
- No private surveillance feeds
- No user data collection
- Rate-limited API access
- Secure backend proxy architecture

---

## Author

Built independently as a full-stack project.
