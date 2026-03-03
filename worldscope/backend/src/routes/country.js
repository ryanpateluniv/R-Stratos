import express from "express";
import { cache } from "../middleware/limiters.js";


const router = express.Router();

// GET /api/country/:name
// Proxies RestCountries API with caching
router.get("/:name", async (req, res, next) => {
  const { name } = req.params;
  const cacheKey = `country:${name.toLowerCase()}`;

  // Check cache
  const cached = cache.get(cacheKey);
  if (cached) {
    res.setHeader("X-Cache", "HIT");
    return res.json(cached);
  }

  try {
    const isCode = name.length === 2;
    const endpoint = isCode
      ? `https://restcountries.com/v3.1/alpha/${name}`
      : `https://restcountries.com/v3.1/name/${encodeURIComponent(name)}?fullText=false`;

    const response = await fetch(endpoint, {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: "Country not found" });
    }

    const data = await response.json();
    const country = Array.isArray(data) ? data[0] : data;

    // Cache for 1 hour (country data rarely changes)
    cache.set(cacheKey, country, 3600);

    res.setHeader("X-Cache", "MISS");
    res.json(country);
  } catch (err) {
    next(err);
  }
});

// GET /api/country/:code/worldbank
// Fetch World Bank economic data
router.get("/:code/worldbank", async (req, res, next) => {
  const { code } = req.params;
  const cacheKey = `worldbank:${code.toLowerCase()}`;

  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  try {
    const indicators = {
      gdp: "NY.GDP.MKTP.CD",
      gdpPerCapita: "NY.GDP.PCAP.CD",
      inflation: "FP.CPI.TOTL.ZG",
      unemployment: "SL.UEM.TOTL.ZS",
      lifeExpectancy: "SP.DYN.LE00.IN",
      literacyRate: "SE.ADT.LITR.ZS",
    };

    const results = {};
    await Promise.allSettled(
      Object.entries(indicators).map(async ([key, indicator]) => {
        const url = `https://api.worldbank.org/v2/country/${code}/indicator/${indicator}?format=json&mrv=1`;
        const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (r.ok) {
          const d = await r.json();
          const value = d?.[1]?.[0]?.value;
          if (value !== null && value !== undefined) {
            results[key] = { value, year: d?.[1]?.[0]?.date };
          }
        }
      })
    );

    cache.set(cacheKey, results, 86400); // 24 hours
    res.json(results);
  } catch (err) {
    next(err);
  }
});

export default router;
