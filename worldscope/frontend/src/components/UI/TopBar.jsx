import { useState, useEffect } from "react";
import "./TopBar.css";

export default function TopBar({ globalStats }) {
  const [time, setTime] = useState(new Date());
  const [systemStatus] = useState("OPERATIONAL");

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toUTCString().replace("GMT", "UTC").slice(0, -4);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="logo-area">
          <div className="logo-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="12" stroke="#00d4ff" strokeWidth="1" opacity="0.5"/>
              <circle cx="14" cy="14" r="8" stroke="#00d4ff" strokeWidth="0.5" opacity="0.3"/>
              <ellipse cx="14" cy="14" rx="5" ry="12" stroke="#00d4ff" strokeWidth="0.8" opacity="0.6"/>
              <line x1="2" y1="14" x2="26" y2="14" stroke="#00d4ff" strokeWidth="0.8" opacity="0.4"/>
              <circle cx="14" cy="14" r="2" fill="#00d4ff"/>
              <circle cx="14" cy="14" r="1" fill="#ffffff"/>
            </svg>
          </div>
          <div>
            <div className="logo-title">R-STRATOS</div>
            <div className="logo-subtitle">OSINT INTELLIGENCE PLATFORM</div>
          </div>
        </div>

        <div className="topbar-divider" />

        <div className="status-indicators">
          <div className="status-item">
            <span className="pulse-dot"></span>
            <span className="status-label">{systemStatus}</span>
          </div>
          <div className="status-item">
            <span className="status-key">FEEDS</span>
            <span className="status-val cyan">{globalStats.events || "—"}</span>
          </div>
          <div className="status-item">
            <span className="status-key">ALERTS</span>
            <span className="status-val red">{globalStats.alerts || "0"}</span>
          </div>
        </div>
      </div>

      <div className="topbar-center">
        <div className="scanning-label">
          <span className="scan-bracket">[</span>
          <span className="scan-text">LIVE GLOBAL MONITORING ACTIVE</span>
          <span className="scan-bracket">]</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="time-display">
          <div className="time-label">ZULU TIME</div>
          <div className="time-value">{formatTime(time)}</div>
        </div>
        <div className="topbar-divider" />
        <div className="user-area">
          <div className="user-icon">⬡</div>
          <div>
            <div className="user-name">ANALYST-01</div>
            <div className="user-clearance">CLEARANCE: OPEN SOURCE</div>
          </div>
        </div>
      </div>
    </header>
  );
}
