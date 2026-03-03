import { useState, useCallback } from "react";
import GlobeView from "./components/Globe/GlobeView";
import IntelPanel from "./components/Panel/IntelPanel";
import TopBar from "./components/UI/TopBar";
import StatusBar from "./components/UI/StatusBar";
import "./styles/globals.css";

export default function App() {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [webcamExpanded, setWebcamExpanded] = useState(false);
  const [globalStats, setGlobalStats] = useState({ events: 0, alerts: 0 });

  const handleLocationSelect = useCallback((location) => {
    setSelectedLocation(location);
    setPanelOpen(true);
    setWebcamExpanded(false); // reset when new location selected
  }, []);

  const handlePanelClose = useCallback(() => {
    setPanelOpen(false);
    setSelectedLocation(null);
    setWebcamExpanded(false);
  }, []);

  return (
    <div className="app-root">
      <TopBar globalStats={globalStats} />

      <main className={`app-main ${webcamExpanded ? "webcam-expanded" : ""}`}>
        <GlobeView
          onLocationSelect={handleLocationSelect}
          selectedLocation={selectedLocation}
          onStatsUpdate={setGlobalStats}
          panelOpen={panelOpen}
        />

        <IntelPanel
          location={selectedLocation}
          isOpen={panelOpen}
          onClose={handlePanelClose}
          webcamExpanded={webcamExpanded}
          onWebcamExpand={setWebcamExpanded}
        />
      </main>

      <StatusBar />
    </div>
  );
}
