import { useEffect, useState } from "react";
import { fetchNews } from "../../../services/api";
import "./Tab.css";

const CATEGORIES = ["ALL", "CONFLICT", "POLITICAL", "ECONOMIC", "DISASTER", "GENERAL"];

const CATEGORY_KEYWORDS = {
  CONFLICT: ["war", "military", "attack", "troops", "missile", "bomb", "conflict", "fighting", "killed", "combat"],
  POLITICAL: ["election", "president", "government", "parliament", "minister", "vote", "policy", "diplomatic", "sanctions"],
  ECONOMIC: ["economy", "gdp", "inflation", "market", "trade", "oil", "dollar", "financial", "bank", "investment"],
  DISASTER: ["earthquake", "flood", "hurricane", "typhoon", "disaster", "emergency", "evacuate", "wildfire", "drought"],
};

function categorize(headline) {
  const lower = headline.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k))) return cat;
  }
  return "GENERAL";
}

function timeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffM = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffM / 60);
  const diffD = Math.floor(diffH / 24);
  if (diffM < 1) return "JUST NOW";
  if (diffM < 60) return `${diffM}M AGO`;
  if (diffH < 24) return `${diffH}H AGO`;
  return `${diffD}D AGO`;
}

export default function NewsTab({ location }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("ALL");

  useEffect(() => {
    if (!location) return;
    setLoading(true);
    setError(null);

    fetchNews(location.name || location.country)
      .then(data => {
        // Categorize each article
        const tagged = (data || []).map(a => ({
          ...a,
          category: categorize(a.title || ""),
        }));
        setArticles(tagged);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [location]);

  const filtered = activeCategory === "ALL"
    ? articles
    : articles.filter(a => a.category === activeCategory);

  return (
    <div className="tab-content" style={{ padding: 0 }}>
      <div className="category-filter">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`cat-btn ${activeCategory === cat ? "active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && (
        <div style={{ padding: 16 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div className="loading-shimmer" style={{ height: 12, borderRadius: 2, marginBottom: 6, width: "40%" }} />
              <div className="loading-shimmer" style={{ height: 16, borderRadius: 2, marginBottom: 4 }} />
              <div className="loading-shimmer" style={{ height: 16, borderRadius: 2, width: "70%" }} />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="tab-error" style={{ margin: 16 }}>
          <span className="error-icon">⚠</span>
          <span>FEED ERROR: {error}</span>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="tab-note" style={{ padding: 24, textAlign: "center" }}>
          NO {activeCategory !== "ALL" ? activeCategory + " " : ""}INTELLIGENCE AVAILABLE
        </div>
      )}

      <div className="news-list">
        {filtered.map((article, i) => (
          <div key={i} className="news-item">
            <div className="news-item-meta">
              <span className={`tag tag-${article.category.toLowerCase()}`}>
                {article.category}
              </span>
              <span className="news-item-time">
                {article.publishedAt ? timeAgo(article.publishedAt) : "UNKNOWN"}
              </span>
            </div>
            <div className="news-item-headline">
              {article.title}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="news-item-source">
                {article.source?.name || article.source || "UNKNOWN SOURCE"}
              </span>
              {article.url && (
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-item-link"
                >
                  [VIEW →]
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="tab-source" style={{ marginTop: 0 }}>
        SOURCES: GDELT PROJECT · GNEWS · PUBLIC RSS FEEDS
      </div>
    </div>
  );
}
