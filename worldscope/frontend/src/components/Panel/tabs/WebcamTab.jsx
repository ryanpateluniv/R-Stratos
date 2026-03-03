import { useEffect, useState } from "react";
import "./Tab.css";

// Curated list of publicly embeddable webcams by city/region
// All sources respect their terms of service for embedding
const PUBLIC_WEBCAMS = {
  "New York": [
    {
      title: "Times Square Live",
      url: "https://www.earthcam.com/usa/newyork/timessquare/?cam=tsstreet",
      embed: "https://www.earthcam.com/usa/newyork/timessquare/?cam=tsstreet&embed=1",
      source: "EarthCam",
    },
    {
      title: "Midtown Manhattan",
      url: "https://www.webcamgalore.com/webcam/United-States/New-York-City/13427.html",
      embed: null,
      source: "WebcamGalore",
    },
  ],
  "London": [
    {
      title: "Tower Bridge View",
      url: "https://www.earthcam.com/world/england/london/?cam=towerbridgelive",
      embed: "https://www.earthcam.com/world/england/london/?cam=towerbridgelive&embed=1",
      source: "EarthCam",
    },
  ],
  "Tokyo": [
    {
      title: "Shibuya Crossing",
      url: "https://www.youtube.com/embed/live_stream?channel=UCBcRF18a7Qf58cCRy5xuWwQ&autoplay=1",
      embed: "https://www.youtube.com/embed/live_stream?channel=UCBcRF18a7Qf58cCRy5xuWwQ&autoplay=0",
      source: "YouTube Live",
    },
  ],
  "Paris": [
    {
      title: "Eiffel Tower Panorama",
      url: "https://www.earthcam.com/world/france/paris/?cam=eiffeltower",
      embed: "https://www.earthcam.com/world/france/paris/?cam=eiffeltower&embed=1",
      source: "EarthCam",
    },
  ],
};

const WINDY_CAMS_BASE = "https://webcams.windy.com/";

export default function WebcamTab({ location, webcamExpanded, onWebcamExpand }) {
  const [webcams, setWebcams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const found = PUBLIC_WEBCAMS[location?.name] || [];
      setWebcams(found);
      setLoading(false);
    }, 600);
  }, [location]);

  if (loading) return (
    <div className="tab-content">
      <div className="loading-shimmer" style={{ height: 200, margin: 16, borderRadius: 4 }} />
    </div>
  );

  return (
    <div className="tab-content" style={{ padding: 0 }}>
      <div className="section-header">
        <span className="section-id">01</span>
        <span className="section-title">PUBLIC CAMERA FEEDS</span>
        <div className="section-line" />
      </div>

      <div style={{ padding: "8px 16px", background: "rgba(255,170,0,0.06)", borderBottom: "1px solid rgba(255,170,0,0.15)" }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--accent-amber)", letterSpacing: "0.1em" }}>
          ⚠ ALL FEEDS ARE PUBLICLY AVAILABLE — NO RESTRICTED ACCESS
        </div>
      </div>

      {webcams.length === 0 ? (
        <div className="webcam-empty">
          <div className="webcam-empty-icon">◌</div>
          <div className="webcam-empty-title">NO PUBLIC FEEDS AVAILABLE</div>
          <div className="webcam-empty-desc">
            No embeddable public webcams are currently indexed for {location?.name}.
            Check Windy Webcams or EarthCam directly for this location.
          </div>
          <a
            href={`https://www.windy.com/webcams/map?${location?.lat},${location?.lng},10`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              color: "var(--accent-cyan)",
              textDecoration: "none",
              border: "1px solid var(--border-primary)",
              padding: "6px 12px",
              borderRadius: 2,
              marginTop: 8,
            }}
          >
            SEARCH WINDY WEBCAMS →
          </a>
        </div>
      ) : (
          <>
            <div style={{ padding: "8px 16px" }}>
              <button
                className="webcam-expand-btn"
                onClick={() => onWebcamExpand(prev => !prev)}
              >
                {webcamExpanded ? "COLLAPSE VIEW" : "EXPAND VIEW"}
              </button>
            </div>

            <div className="webcam-grid">
              {webcams.map((cam, i) => (
                <div key={i} className="webcam-item">
                  {cam.embed ? (
                    <iframe
                      className="webcam-frame"
                      src={cam.embed}
                      title={cam.title}
                      frameBorder="0"
                      allowFullScreen
                      sandbox="allow-scripts allow-same-origin allow-popups"
                    />
                  ) : (
                    <div style={{
                      width: "100%",
                      aspectRatio: "16/9",
                      background: "var(--bg-card)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      borderBottom: "1px solid var(--border-primary)",
                    }}>
                      <div style={{ fontSize: 32, opacity: 0.3 }}>◌</div>
                      <div style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 9,
                        color: "var(--text-dim)",
                        letterSpacing: "0.1em"
                      }}>
                        EMBED NOT AVAILABLE
                      </div>
                      <a
                        href={cam.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: 9,
                          color: "var(--accent-cyan)",
                          textDecoration: "none",
                        }}
                      >
                        OPEN IN NEW TAB →
                      </a>
                    </div>
                  )}

                  <div className="webcam-info">
                    <div className="webcam-title">{cam.title}</div>
                    <div className="webcam-meta">
                      SOURCE: {cam.source} · PUBLIC ACCESS
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}


      <div className="section-header">
        <span className="section-id">02</span>
        <span className="section-title">WINDY WEATHER CAM SEARCH</span>
        <div className="section-line" />
      </div>

      <div style={{ padding: 16 }}>
        <a
          href={`https://www.windy.com/webcams/map?${location?.lat},${location?.lng},8`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 14px",
            background: "var(--bg-card)",
            border: "1px solid var(--border-primary)",
            borderRadius: 3,
            textDecoration: "none",
            color: "var(--text-primary)",
            fontFamily: "var(--font-ui)",
            fontSize: 13,
            transition: "all 150ms",
          }}
        >
          <span>Search {location?.name} on Windy Webcams</span>
          <span style={{ color: "var(--accent-cyan)", fontFamily: "var(--font-mono)", fontSize: 11 }}>→</span>
        </a>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-dim)", marginTop: 6, letterSpacing: "0.08em" }}>
          WINDY.COM AGGREGATES PUBLICLY SUBMITTED WEBCAMS WORLDWIDE
        </div>
      </div>

      <div className="tab-source">
        SOURCES: EARTHCAM · WINDY WEBCAMS · YOUTUBE LIVE — PUBLIC FEEDS ONLY
      </div>
    </div>
  );
}
