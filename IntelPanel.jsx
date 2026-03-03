import { useState } from "react";
import OverviewTab from "./tabs/OverviewTab";
import NewsTab from "./tabs/NewsTab";
import WeatherTab from "./tabs/WeatherTab";
import WebcamTab from "./tabs/WebcamTab";
import "./IntelPanel.css";

const TABS = [
  { id: "overview", label: "OVERVIEW", icon: "◈" },
  { id: "news", label: "INTELLIGENCE", icon: "◉" },
  { id: "weather", label: "WEATHER", icon: "◎" },
  { id: "webcams", label: "FEEDS", icon: "◌" },
];

export default function IntelPanel({ location, isOpen, onClose, webcamExpanded, onWebcamExpand }) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <aside className={`intel-panel ${isOpen ? "open" : ""}`}>
      {/* Panel header */}
      <div className="panel-header">
        <div className="panel-header-top">
          <div className="panel-location-info">
            <div className="panel-location-type">
              {location?.type === "city" ? "CITY ANALYSIS" : "COUNTRY ANALYSIS"}
            </div>
            <div className="panel-location-name">
              {location?.name || "SELECT A LOCATION"}
            </div>
            {location?.country && (
              <div className="panel-location-sub">
                {location.country}
                {location.lat && location.lng && (
                  <span className="panel-coords">
                    {" "}· {location.lat.toFixed(2)}°N {location.lng.toFixed(2)}°E
                  </span>
                )}
              </div>
            )}
          </div>
          <button className="panel-close-btn" onClick={onClose} aria-label="Close panel">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <line x1="2" y1="2" x2="14" y2="14" stroke="currentColor" strokeWidth="1.5"/>
              <line x1="14" y1="2" x2="2" y2="14" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </button>
        </div>

        {/* Tab bar */}
        <div className="panel-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`panel-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Panel body */}
      <div className="panel-body">
        {location ? (
          <>
            {activeTab === "overview" && <OverviewTab location={location} />}
            {activeTab === "news" && <NewsTab location={location} />}
            {activeTab === "weather" && <WeatherTab location={location} />}
            {activeTab === "webcams" && (<WebcamTab location={location} webcamExpanded={webcamExpanded} onWebcamExpand={onWebcamExpand} />)}
          </>
        ) : (
          <div className="panel-empty">
            <div className="empty-icon">◈</div>
            <div className="empty-title">NO LOCATION SELECTED</div>
            <div className="empty-sub">Click a marker on the globe to begin analysis</div>
          </div>
        )}
      </div>

      {/* Scan line effect */}
      <div className="panel-scanline" />
    </aside>
  );
}
