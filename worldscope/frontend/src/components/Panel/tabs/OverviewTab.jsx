import { useEffect, useState } from "react";
import { fetchCountryData } from "../../../services/api";
import "./Tab.css";

function DataRow({ label, value, accent }) {
  return (
    <div className="data-row">
      <span className="data-label">{label}</span>
      <span className={`data-value ${accent ? "accent" : ""}`}>{value ?? "—"}</span>
    </div>
  );
}

function SectionHeader({ title, id }) {
  return (
    <div className="section-header">
      <span className="section-id">{id}</span>
      <span className="section-title">{title}</span>
      <div className="section-line" />
    </div>
  );
}

export default function OverviewTab({ location }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!location) return;
    setLoading(true);
    setError(null);
    setData(null);

    fetchCountryData(location.country || location.name)
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [location]);

  if (loading) return (
    <div className="tab-content">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="loading-shimmer" style={{
          height: 18,
          borderRadius: 2,
          margin: "8px 16px",
          width: `${60 + Math.random() * 30}%`
        }} />
      ))}
    </div>
  );

  if (error) return (
    <div className="tab-content">
      <div className="tab-error">
        <span className="error-icon">⚠</span>
        <span>DATA FETCH ERROR: {error}</span>
      </div>
    </div>
  );

  return (
    <div className="tab-content">
      <SectionHeader title="LOCATION PROFILE" id="01" />

      {data ? (
        <div className="data-section">
          <DataRow label="OFFICIAL NAME" value={data.name?.official} accent />
          <DataRow label="CAPITAL" value={data.capital?.[0]} />
          <DataRow label="REGION" value={`${data.region} / ${data.subregion}`} />
          <DataRow label="POPULATION" value={data.population?.toLocaleString()} accent />
          <DataRow label="AREA" value={data.area ? `${data.area.toLocaleString()} km²` : null} />
          <DataRow label="LANGUAGES" value={data.languages ? Object.values(data.languages).join(", ") : null} />
          <DataRow label="CURRENCY" value={data.currencies ? Object.values(data.currencies).map(c => `${c.name} (${c.symbol})`).join(", ") : null} />
          <DataRow label="TIMEZONE" value={data.timezones?.[0]} />
          <DataRow label="CALLING CODE" value={data.idd?.root && data.idd?.suffixes?.[0] ? `${data.idd.root}${data.idd.suffixes[0]}` : null} />
          <DataRow label="UN MEMBER" value={data.unMember ? "YES" : "NO"} />
          <DataRow label="LANDLOCKED" value={data.landlocked ? "YES" : "NO"} />
        </div>
      ) : (
        <div className="tab-note">No data available for this location.</div>
      )}

      <SectionHeader title="COORDINATES" id="02" />
      <div className="data-section">
        <DataRow label="LATITUDE" value={location.lat?.toFixed(4) + "°"} accent />
        <DataRow label="LONGITUDE" value={location.lng?.toFixed(4) + "°"} accent />
        <DataRow label="LOCATION TYPE" value={location.type?.toUpperCase()} />
        <DataRow label="ISO COUNTRY" value={location.country} />
      </div>

      {data?.flags?.png && (
        <>
          <SectionHeader title="FLAG" id="03" />
          <div className="flag-container">
            <img src={data.flags.png} alt={`Flag of ${data.name?.common}`} className="country-flag" />
            <div className="flag-caption">{data.flags.alt || `Flag of ${data.name?.common}`}</div>
          </div>
        </>
      )}

      {data?.coatOfArms?.png && (
        <div className="arms-container">
          <img src={data.coatOfArms.png} alt="Coat of arms" className="coat-of-arms" />
        </div>
      )}

      <div className="tab-source">
        SOURCE: RESTCOUNTRIES.COM — PUBLIC DOMAIN DATA
      </div>
    </div>
  );
}
