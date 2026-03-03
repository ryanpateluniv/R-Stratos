import express from "express";
import { cache } from "../middleware/limiters.js";


const router = express.Router();

// GET /api/city/:name — return city info using OpenWeather Geocoding (free)
router.get("/:name", async (req, res, next) => {
  const { name } = req.params;
  const cacheKey = `city:${name.toLowerCase()}`;

  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  try {
    if (!process.env.OPENWEATHER_KEY) {
      return res.status(503).json({ error: "OpenWeather key not configured" });
    }

    const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(name)}&limit=1&appid=${process.env.OPENWEATHER_KEY}`;
    const response = await fetch(geoUrl, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("Geocoding failed");

    const data = await response.json();
    if (!data.length) return res.status(404).json({ error: "City not found" });

    const city = {
      name: data[0].name,
      country: data[0].country,
      state: data[0].state,
      lat: data[0].lat,
      lng: data[0].lon,
    };

    cache.set(cacheKey, city, 3600);
    res.json(city);
  } catch (err) {
    next(err);
  }
});

export default router;
