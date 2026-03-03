// API Service Layer
// Handles all external data fetching with fallbacks and caching

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";
const OPENWEATHER_KEY = import.meta.env.VITE_OPENWEATHER_KEY || "";
const GNEWS_KEY = import.meta.env.VITE_GNEWS_KEY || "";

// Simple in-memory cache
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

// ─────────────────────────────────────────────
// COUNTRY DATA — RestCountries.com (free, no key)
// ─────────────────────────────────────────────
export async function fetchCountryData(countryCodeOrName) {
  const cacheKey = `country:${countryCodeOrName}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    // Try backend proxy first (for caching)
    const backendRes = await fetch(`${BACKEND_URL}/api/country/${encodeURIComponent(countryCodeOrName)}`);
    if (backendRes.ok) {
      const data = await backendRes.json();
      setCached(cacheKey, data);
      return data;
    }
  } catch {
    // Fall through to direct API
  }

  // Direct fallback — RestCountries is CORS-friendly
  try {
    const isCode = countryCodeOrName.length === 2;
    const endpoint = isCode
      ? `https://restcountries.com/v3.1/alpha/${countryCodeOrName}`
      : `https://restcountries.com/v3.1/name/${encodeURIComponent(countryCodeOrName)}?fullText=false`;

    const res = await fetch(endpoint);
    if (!res.ok) throw new Error(`RestCountries error: ${res.status}`);
    const data = await res.json();
    const country = Array.isArray(data) ? data[0] : data;
    setCached(cacheKey, country);
    return country;
  } catch (err) {
    console.error("[fetchCountryData]", err);
    throw err;
  }
}

// ─────────────────────────────────────────────
// NEWS — GNews API (free tier: 100 req/day)
// Fallback: GDELT Project API (fully public)
// ─────────────────────────────────────────────
export async function fetchNews(query) {
  const cacheKey = `news:${query}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  // Try backend proxy
  try {
    const res = await fetch(`${BACKEND_URL}/api/news?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = await res.json();
      setCached(cacheKey, data.articles || data);
      return data.articles || data;
    }
  } catch {
    // Fall through
  }

  // Try GNews directly if key available
  if (GNEWS_KEY) {
    try {
      const res = await fetch(
        `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&max=20&apikey=${GNEWS_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        const articles = data.articles || [];
        setCached(cacheKey, articles);
        return articles;
      }
    } catch (err) {
      console.warn("[fetchNews GNews]", err);
    }
  }

  // GDELT fallback — fully public, no key needed
  try {
    const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&maxrecords=20&format=json&sourcelang=english`;
    const res = await fetch(gdeltUrl);
    if (res.ok) {
      const data = await res.json();
      const articles = (data.articles || []).map(a => ({
        title: a.title,
        url: a.url,
        publishedAt: a.seendate,
        source: { name: a.domain },
      }));
      setCached(cacheKey, articles);
      return articles;
    }
  } catch (err) {
    console.warn("[fetchNews GDELT]", err);
  }

  // Mock fallback for demo
  return getMockNews(query);
}

// ─────────────────────────────────────────────
// WEATHER — OpenWeatherMap One Call API
// ─────────────────────────────────────────────
export async function fetchWeather(lat, lng, locationName) {
  const cacheKey = `weather:${lat}:${lng}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  // Try backend proxy
  try {
    const res = await fetch(`${BACKEND_URL}/api/weather?lat=${lat}&lng=${lng}`);
    if (res.ok) {
      const data = await res.json();
      setCached(cacheKey, data);
      return data;
    }
  } catch {
    // Fall through
  }

  if (!OPENWEATHER_KEY) {
    return getMockWeather(locationName);
  }

  try {
    // Current weather
    const currentRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&units=metric&appid=${OPENWEATHER_KEY}`
    );
    const currentData = await currentRes.json();

    // One Call for forecast + alerts
    const oneCallRes = await fetch(
      `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lng}&units=metric&exclude=minutely,hourly&appid=${OPENWEATHER_KEY}`
    );
    const oneCallData = oneCallRes.ok ? await oneCallRes.json() : {};

    const result = {
      current: {
        temp: currentData.main?.temp,
        feels_like: currentData.main?.feels_like,
        humidity: currentData.main?.humidity,
        pressure: currentData.main?.pressure,
        wind_speed: currentData.wind?.speed,
        visibility: currentData.visibility,
        clouds: currentData.clouds?.all,
        description: currentData.weather?.[0]?.description,
        icon: currentData.weather?.[0]?.icon,
        uvi: oneCallData.current?.uvi,
        alerts: oneCallData.alerts || [],
      },
      forecast: oneCallData.daily || [],
    };

    setCached(cacheKey, result);
    return result;
  } catch (err) {
    console.error("[fetchWeather]", err);
    return getMockWeather(locationName);
  }
}

// ─────────────────────────────────────────────
// MOCK DATA (when APIs unavailable)
// ─────────────────────────────────────────────
function getMockNews(query) {
  return [
    {
      title: `Latest developments in ${query}: International community responds`,
      url: "#",
      publishedAt: new Date().toISOString(),
      source: { name: "DEMO MODE — Configure GNEWS_KEY" },
    },
    {
      title: `Economic outlook for ${query} amid global uncertainty`,
      url: "#",
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      source: { name: "DEMO MODE — Configure GNEWS_KEY" },
    },
    {
      title: `${query}: Political situation update and analysis`,
      url: "#",
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      source: { name: "DEMO MODE — Configure GNEWS_KEY" },
    },
  ];
}

function getMockWeather(name) {
  return {
    current: {
      temp: 18,
      feels_like: 16,
      humidity: 65,
      pressure: 1013,
      wind_speed: 4.5,
      visibility: 10000,
      clouds: 40,
      description: "partly cloudy",
      icon: "02d",
      uvi: 3,
      alerts: [],
    },
    forecast: [
      { dt: Date.now() / 1000, temp: { max: 21, min: 14 }, weather: [{ description: "sunny", icon: "01d" }] },
      { dt: (Date.now() + 86400000) / 1000, temp: { max: 18, min: 12 }, weather: [{ description: "cloudy", icon: "04d" }] },
      { dt: (Date.now() + 172800000) / 1000, temp: { max: 16, min: 11 }, weather: [{ description: "light rain", icon: "10d" }] },
    ],
  };
}
