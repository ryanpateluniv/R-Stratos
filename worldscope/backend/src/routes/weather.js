import express from "express";
import { cache, tightLimiter } from "../middleware/limiters.js";


const router = express.Router();

// GET /api/weather?lat=&lng=
router.get("/", tightLimiter, async (req, res, next) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) return res.status(400).json({ error: "lat and lng are required" });

  const roundedLat = parseFloat(lat).toFixed(2);
  const roundedLng = parseFloat(lng).toFixed(2);
  const cacheKey = `weather:${roundedLat}:${roundedLng}`;

  const cached = cache.get(cacheKey);
  if (cached) {
    res.setHeader("X-Cache", "HIT");
    return res.json(cached);
  }

  if (!process.env.OPENWEATHER_KEY) {
    return res.status(503).json({
      error: "Weather API not configured",
      hint: "Set OPENWEATHER_KEY in backend .env",
    });
  }

  try {
    const key = process.env.OPENWEATHER_KEY;

    // Current weather
    const [currentRes, oneCallRes] = await Promise.allSettled([
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&units=metric&appid=${key}`,
        { signal: AbortSignal.timeout(8000) }
      ),
      fetch(
        `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lng}&units=metric&exclude=minutely,hourly&appid=${key}`,
        { signal: AbortSignal.timeout(8000) }
      ),
    ]);

    let current = {};
    let forecast = [];
    let alerts = [];

    if (currentRes.status === "fulfilled" && currentRes.value.ok) {
      const d = await currentRes.value.json();
      current = {
        temp: d.main?.temp,
        feels_like: d.main?.feels_like,
        humidity: d.main?.humidity,
        pressure: d.main?.pressure,
        wind_speed: d.wind?.speed,
        wind_deg: d.wind?.deg,
        visibility: d.visibility,
        clouds: d.clouds?.all,
        description: d.weather?.[0]?.description,
        icon: d.weather?.[0]?.icon,
      };
    }

    if (oneCallRes.status === "fulfilled" && oneCallRes.value.ok) {
      const d = await oneCallRes.value.json();
      current.uvi = d.current?.uvi;
      forecast = d.daily || [];
      alerts = d.alerts || [];
    }

    current.alerts = alerts;

    const result = { current, forecast };
    // Cache 30 minutes
    cache.set(cacheKey, result, 1800);

    res.setHeader("X-Cache", "MISS");
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
