import { useState, useEffect } from "react";
import "./StatusBar.css";

export default function StatusBar() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick(x => x + 1), 2000);
    return () => clearInterval(t);
  }, []);

  const feeds = [
    { label: "RESTCOUNTRIES", status: "LIVE" },
    { label: "OPENWEATHER", status: "LIVE" },
    { label: "GDELT", status: "LIVE" },
    { label: "WORLDBANK", status: "LIVE" },
    { label: "WINDY", status: "LIVE" },
  ];

  return (
    <footer className="statusbar">
      <div className="statusbar-feeds">
        {feeds.map(f => (
          <div className="feed-item" key={f.label}>
            <span className="pulse-dot cyan" style={{ width: 5, height: 5 }}></span>
            <span className="feed-label">{f.label}</span>
            <span className="feed-status">{f.status}</span>
          </div>
        ))}
      </div>
      <div className="statusbar-center">
        <span className="status-ticker">R-STRATOS v1.0.0 — OPEN SOURCE INTELLIGENCE PLATFORM — ALL DATA PUBLICLY AVAILABLE</span>
      </div>
      <div className="statusbar-right">
        <span className="legal-note">FOR INFORMATIONAL PURPOSES ONLY</span>
      </div>
    </footer>
  );
}
