import express from "express";
import { cache } from "../middleware/limiters.js";


const router = express.Router();

// GET /api/events — fetch global events from GDELT
// GDELT is 100% public and free
router.get("/", async (req, res, next) => {
  const { limit = 50 } = req.query;
  const cacheKey = `events:global:${limit}`;

  const cached = cache.get(cacheKey);
  if (cached) {
    res.setHeader("X-Cache", "HIT");
    return res.json(cached);
  }

  try {
    // GDELT 2.0 Events API — returns recent global events with geo-coordinates
    const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=conflict+OR+political+OR+disaster&mode=artlist&maxrecords=${Math.min(limit, 100)}&format=json&sourcelang=english&sort=DateDesc`;

    const response = await fetch(gdeltUrl, {
      signal: AbortSignal.timeout(12000),
      headers: { "Accept": "application/json" },
    });

    if (!response.ok) {
      throw new Error(`GDELT error: ${response.status}`);
    }

    const data = await response.json();
    const events = (data.articles || []).map(a => ({
      id: a.url,
      title: a.title,
      url: a.url,
      date: a.seendate,
      domain: a.domain,
      language: a.language,
    }));

    const result = { events, count: events.length, source: "GDELT Project" };
    cache.set(cacheKey, result, 300); // 5 min cache

    res.setHeader("X-Cache", "MISS");
    res.json(result);
  } catch (err) {
    console.error("[events]", err.message);
    // Return empty rather than error
    res.json({ events: [], count: 0, error: err.message });
  }
});

// GET /api/events/geo — events with geolocated data
router.get("/geo", async (req, res, next) => {
  const { lat, lng, radius = 500 } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: "lat and lng required" });

  const cacheKey = `events:geo:${lat}:${lng}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  try {
    const query = `(conflict OR disaster OR political) near:${lat}:${lng}:${radius}`;
    const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&maxrecords=20&format=json&sourcelang=english`;
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error("GDELT geo error");
    const data = await response.json();
    const result = { events: data.articles || [], source: "GDELT" };
    cache.set(cacheKey, result, 300);
    res.json(result);
  } catch (err) {
    res.json({ events: [], error: err.message });
  }
});

export default router;
