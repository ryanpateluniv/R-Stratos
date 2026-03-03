import { useState, useCallback } from "react";
import GlobeView from "./components/Globe/GlobeView";
import IntelPanel from "./components/Panel/IntelPanel";
import TopBar from "./components/UI/TopBar";
import StatusBar from "./components/UI/StatusBar";
import "./styles/globals.css";

export default function App() {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [globalStats, setGlobalStats] = useState({ events: 0, alerts: 0 });

  const handleLocationSelect = useCallback((location) => {
    setSelectedLocation(location);
    setPanelOpen(true);
  }, []);

  const handlePanelClose = useCallback(() => {
    setPanelOpen(false);
    setSelectedLocation(null);
  }, []);

  return (
    <div className="app-root">
      <TopBar globalStats={globalStats} />
      <main className="app-main">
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
        />
      </main>
      <StatusBar />
    </div>
  );
}
