import express from "express";
import { cache, tightLimiter } from "../middleware/limiters.js";

const router = express.Router();
const MAX_ARTICLES = 20;

// GET /api/news?q=query&lang=en&max=20
router.get("/", tightLimiter, async (req, res, next) => {
  const { q, lang = "en" } = req.query;
  const max = Math.min(Math.max(parseInt(req.query.max, 10) || 20, 1), MAX_ARTICLES);

  if (!q) return res.status(400).json({ error: "Query parameter 'q' is required" });

  const cacheKey = `news:${q}:${lang}:${max}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    res.setHeader("X-Cache", "HIT");
    return res.json(cached);
  }

  let articles = [];
  let source = "none";
  const warnings = [];

  // Strategy 1: GNews API
  if (process.env.GNEWS_KEY) {
    try {
      const url = new URL("https://gnews.io/api/v4/search");
      url.searchParams.set("q", q);
      url.searchParams.set("lang", lang);
      url.searchParams.set("max", max);
      url.searchParams.set("apikey", process.env.GNEWS_KEY);

      const response = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });
      if (response.ok) {
        const data = await response.json();
        articles = data.articles || [];
        source = "gnews";
      }
    } catch (err) {
      console.warn("[news] GNews failed:", err.message);
      warnings.push("gnews_failed");
    }
  }

  // Strategy 2: GDELT Project (free, no key)
  if (articles.length === 0) {
    try {
      const gdeltUrl = new URL("https://api.gdeltproject.org/api/v2/doc/doc");
      gdeltUrl.searchParams.set("query", q);
      gdeltUrl.searchParams.set("mode", "artlist");
      gdeltUrl.searchParams.set("maxrecords", max);
      gdeltUrl.searchParams.set("format", "json");
      gdeltUrl.searchParams.set("sourcelang", "english");
      gdeltUrl.searchParams.set("sort", "DateDesc");

      const response = await fetch(gdeltUrl.toString(), { signal: AbortSignal.timeout(10000) });
      if (response.ok) {
        const data = await response.json();
        articles = (data.articles || []).map(a => ({
          title: a.title,
          description: null, // GDELT doesn't provide descriptions
          url: a.url,
          publishedAt: a.seendate,
          source: { name: a.domain },
          image: null,
        }));
        source = "gdelt";
      }
    } catch (err) {
      console.warn("[news] GDELT failed:", err.message);
      warnings.push("gdelt_failed");
    }
  }

  // Strategy 3: Google News RSS via AllOrigins proxy
  if (articles.length === 0) {
    try {
      const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`;
      const response = await fetch(proxyUrl, { signal: AbortSignal.timeout(8000) });
      if (response.ok) {
        const xml = await response.text();
        articles = parseRSS(xml, max);
        source = "google_rss";
      }
    } catch (err) {
      console.warn("[news] RSS failed:", err.message);
      warnings.push("rss_failed");
    }
  }

  const result = {
    articles,
    source,
    query: q,
    count: articles.length,
    ...(warnings.length > 0 && { warnings }),
  };

  // Only cache successful (non-empty) results
  if (articles.length > 0) {
    cache.set(cacheKey, result, 600);
  }

  res.setHeader("X-Cache", "MISS");
  res.json(result);
});

function parseRSS(xml, max = 20) {
  const articles = [];
  const items = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];

  for (const item of items.slice(0, max)) {
    const title =
      item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] ||
      item.match(/<title>(.*?)<\/title>/)?.[1] ||
      "Untitled";
    const link = item.match(/<link>(.*?)<\/link>/)?.[1] || "#";
    const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";
    const sourceName = item.match(/<source[^>]*>(.*?)<\/source>/)?.[1] || "Google News";

    articles.push({
      title: title.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"),
      url: link,
      publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
      source: { name: sourceName },
      description: null,
      image: null,
    });
  }

  return articles;
}

export default router;