import { useEffect, useRef, useState, useCallback } from "react";
import "./GlobeView.css";

// Globe.gl is loaded via CDN script tag in index.html
// This component wraps the vanilla globe.gl instance

const CITY_MARKERS = [
  { lat: 40.7128, lng: -74.006, label: "New York", country: "US", type: "city" },
  { lat: 51.5074, lng: -0.1278, label: "London", country: "GB", type: "city" },
  { lat: 48.8566, lng: 2.3522, label: "Paris", country: "FR", type: "city" },
  { lat: 35.6762, lng: 139.6503, label: "Tokyo", country: "JP", type: "city" },
  { lat: 55.7558, lng: 37.6173, label: "Moscow", country: "RU", type: "city" },
  { lat: 39.9042, lng: 116.4074, label: "Beijing", country: "CN", type: "city" },
  { lat: -33.8688, lng: 151.2093, label: "Sydney", country: "AU", type: "city" },
  { lat: 19.4326, lng: -99.1332, label: "Mexico City", country: "MX", type: "city" },
  { lat: -23.5558, lng: -46.6396, label: "São Paulo", country: "BR", type: "city" },
  { lat: 28.6139, lng: 77.209, label: "New Delhi", country: "IN", type: "city" },
  { lat: 30.0444, lng: 31.2357, label: "Cairo", country: "EG", type: "city" },
  { lat: -1.2921, lng: 36.8219, label: "Nairobi", country: "KE", type: "city" },
  { lat: 1.3521, lng: 103.8198, label: "Singapore", country: "SG", type: "city" },
  { lat: 25.2048, lng: 55.2708, label: "Dubai", country: "AE", type: "city" },
  { lat: 37.5665, lng: 126.978, label: "Seoul", country: "KR", type: "city" },
  { lat: 52.52, lng: 13.405, label: "Berlin", country: "DE", type: "city" },
  { lat: 41.9028, lng: 12.4964, label: "Rome", country: "IT", type: "city" },
  { lat: -34.6037, lng: -58.3816, label: "Buenos Aires", country: "AR", type: "city" },
  { lat: 6.5244, lng: 3.3792, label: "Lagos", country: "NG", type: "city" },
  { lat: -26.2041, lng: 28.0473, label: "Johannesburg", country: "ZA", type: "city" },
];

// Sample event arcs (origin → destination for global events visualization)
const EVENT_ARCS = [
  { startLat: 40.7128, startLng: -74.006, endLat: 51.5074, endLng: -0.1278, color: "#00d4ff" },
  { startLat: 35.6762, startLng: 139.6503, endLat: 39.9042, endLng: 116.4074, color: "#ff2d55" },
  { startLat: 28.6139, startLng: 77.209, endLat: 25.2048, endLng: 55.2708, color: "#00ff88" },
  { startLat: 51.5074, startLng: -0.1278, endLat: 48.8566, endLng: 2.3522, color: "#ffaa00" },
  { startLat: -23.5558, startLng: -46.6396, endLat: 40.7128, endLng: -74.006, color: "#00d4ff" },
  { startLat: 55.7558, startLng: 37.6173, endLat: 52.52, endLng: 13.405, color: "#c084fc" },
  { startLat: 1.3521, startLng: 103.8198, endLat: 35.6762, endLng: 139.6503, color: "#00d4ff" },
  { startLat: -33.8688, startLng: 151.2093, endLat: 1.3521, endLng: 103.8198, color: "#00ff88" },
];

export default function GlobeView({ onLocationSelect, selectedLocation, panelOpen, onStatsUpdate }) {
  const containerRef = useRef(null);
  const globeRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Wait for Globe.gl to be available (loaded via CDN)
    const initGlobe = () => {
      if (typeof window.Globe === "undefined") {
        setTimeout(initGlobe, 200);
        return;
      }

      const { width, height } = containerRef.current.getBoundingClientRect();

      const globe = window.Globe()
        .width(width)
        .height(height)
        .backgroundColor("rgba(0,0,0,0)")
        .globeImageUrl("//unpkg.com/three-globe/example/img/earth-dark.jpg")
        .bumpImageUrl("//unpkg.com/three-globe/example/img/earth-topology.png")
        .atmosphereColor("rgba(0,120,255,0.15)")
        .atmosphereAltitude(0.18)
        // Markers
        .pointsData(CITY_MARKERS)
        .pointLat("lat")
        .pointLng("lng")
        .pointColor(() => "#00d4ff")
        .pointAltitude(0.01)
        .pointRadius(0.35)
        .pointLabel(d => `
          <div style="
            background: rgba(4,13,26,0.92);
            border: 1px solid rgba(0,212,255,0.4);
            padding: 6px 10px;
            border-radius: 3px;
            font-family: 'Share Tech Mono', monospace;
            font-size: 11px;
            color: #00d4ff;
            white-space: nowrap;
          ">
            <div style="font-size:13px;margin-bottom:2px;">${d.label}</div>
            <div style="color:#7aa0c0;font-size:9px;">${d.country} · CLICK TO ANALYZE</div>
          </div>
        `)
        .onPointClick((point) => {
          onLocationSelect({
            type: "city",
            name: point.label,
            country: point.country,
            lat: point.lat,
            lng: point.lng,
          });
          globe.pointOfView({ lat: point.lat, lng: point.lng, altitude: 1.5 }, 1000);
        })
        // Arcs
        .arcsData(EVENT_ARCS)
        .arcStartLat("startLat")
        .arcStartLng("startLng")
        .arcEndLat("endLat")
        .arcEndLng("endLng")
        .arcColor("color")
        .arcAltitude(0.3)
        .arcStroke(0.4)
        .arcDashLength(0.5)
        .arcDashGap(0.5)
        .arcDashAnimateTime(3000)
        .arcLabel(() => "")
        (containerRef.current);

      // Style the globe renderer
      const renderer = globe.renderer();
      renderer.setClearColor(0x000000, 0);

      globeRef.current = globe;
      setReady(true);
      onStatsUpdate({ events: EVENT_ARCS.length * 12, alerts: 3 });

      // Auto-rotate
      let rotateTimer;
      const startRotate = () => {
        const controls = globe.controls();
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.3;
      };
      const stopRotate = () => {
        const controls = globe.controls();
        controls.autoRotate = false;
        clearTimeout(rotateTimer);
      };
      const resumeRotate = () => {
        rotateTimer = setTimeout(startRotate, 5000);
      };

      startRotate();
      containerRef.current.addEventListener("mousedown", stopRotate);
      containerRef.current.addEventListener("mouseup", resumeRotate);
      containerRef.current.addEventListener("touchstart", stopRotate);
      containerRef.current.addEventListener("touchend", resumeRotate);
    };

    initGlobe();

    // Resize handler
    const ro = new ResizeObserver(entries => {
      if (globeRef.current) {
        const { width, height } = entries[0].contentRect;
        globeRef.current.width(width).height(height);
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      if (globeRef.current) {
        globeRef.current._destructor?.();
      }
    };
  }, []);

  // Shift globe left when panel opens
  useEffect(() => {
    if (!globeRef.current || !containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    globeRef.current.width(width).height(height);
  }, [panelOpen]);

  return (
    <div className="globe-wrapper">
      <div
        ref={containerRef}
        className={`globe-container ${panelOpen ? "panel-open" : ""}`}
      />

      {!ready && (
        <div className="globe-loading">
          <div className="globe-loading-inner">
            <div className="loading-ring" />
            <div className="loading-text">INITIALIZING GLOBE FEED</div>
            <div className="loading-sub">LOADING SATELLITE IMAGERY...</div>
          </div>
        </div>
      )}

      <div className="globe-overlay-hints">
        <div className="hint-item">
          <span className="hint-key">DRAG</span>
          <span className="hint-label">ROTATE</span>
        </div>
        <div className="hint-item">
          <span className="hint-key">SCROLL</span>
          <span className="hint-label">ZOOM</span>
        </div>
        <div className="hint-item">
          <span className="hint-key">CLICK</span>
          <span className="hint-label">ANALYZE</span>
        </div>
      </div>

      <div className="globe-legend">
        <div className="legend-item">
          <span className="legend-dot" style={{ background: "#00d4ff" }} />
          <span>MAJOR CITIES</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot" style={{ background: "#00d4ff", opacity: 0.6 }} />
          <span>EVENT ARCS</span>
        </div>
      </div>
    </div>
  );
}
