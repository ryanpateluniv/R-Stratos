import { useEffect, useState } from "react";
import { fetchWeather } from "../../../services/api";
import "./Tab.css";

const WEATHER_ICONS = {
  "01d": "☀️", "01n": "🌙",
  "02d": "⛅", "02n": "⛅",
  "03d": "☁️", "03n": "☁️",
  "04d": "☁️", "04n": "☁️",
  "09d": "🌧️", "09n": "🌧️",
  "10d": "🌦️", "10n": "🌦️",
  "11d": "⛈️", "11n": "⛈️",
  "13d": "❄️", "13n": "❄️",
  "50d": "🌫️", "50n": "🌫️",
};

function getIcon(code) {
  return WEATHER_ICONS[code] || "🌡️";
}

function getDayName(timestamp) {
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  return days[new Date(timestamp * 1000).getDay()];
}

export default function WeatherTab({ location }) {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!location) return;
    setLoading(true);
    setError(null);

    fetchWeather(location.lat, location.lng, location.name)
      .then(data => {
        setWeather(data.current);
        setForecast(data.forecast || []);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [location]);

  if (loading) return (
    <div className="tab-content">
      <div className="loading-shimmer" style={{ height: 120, margin: 16, borderRadius: 4 }} />
      <div className="loading-shimmer" style={{ height: 80, margin: 16, borderRadius: 4 }} />
    </div>
  );

  if (error) return (
    <div className="tab-content">
      <div className="tab-error" style={{ margin: 16 }}>
        <span className="error-icon">⚠</span>
        <span>WEATHER FEED ERROR: {error}</span>
      </div>
      <div className="tab-note">
        Configure VITE_OPENWEATHER_KEY in your .env file to enable weather data.
      </div>
    </div>
  );

  if (!weather) return null;

  return (
    <div className="tab-content" style={{ padding: 0 }}>
      {/* Windy embed for the location */}
      <iframe
        className="windy-embed"
        src={`https://embed.windy.com/embed2.html?lat=${location.lat}&lon=${location.lng}&detailLat=${location.lat}&detailLon=${location.lng}&width=420&height=260&zoom=5&level=surface&overlay=wind&product=ecmwf&menu=&message=&marker=&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=default&metricTemp=default&radarRange=-1`}
        frameBorder="0"
        title="Windy weather map"
      />

      <div className="section-header" style={{ marginTop: 0 }}>
        <span className="section-id">01</span>
        <span className="section-title">CURRENT CONDITIONS</span>
        <div className="section-line" />
      </div>

      <div className="weather-current">
        <div className="weather-main">
          <div className="weather-icon-big">
            {getIcon(weather.icon)}
          </div>
          <div>
            <div className="weather-temp-big">{Math.round(weather.temp)}°C</div>
            <div className="weather-desc">{weather.description}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-dim)", marginTop: 4 }}>
              FEELS LIKE {Math.round(weather.feels_like)}°C
            </div>
          </div>
        </div>

        <div className="weather-grid">
          <div className="weather-stat">
            <div className="weather-stat-label">HUMIDITY</div>
            <div className="weather-stat-value">{weather.humidity}%</div>
          </div>
          <div className="weather-stat">
            <div className="weather-stat-label">WIND</div>
            <div className="weather-stat-value">{weather.wind_speed} m/s</div>
          </div>
          <div className="weather-stat">
            <div className="weather-stat-label">PRESSURE</div>
            <div className="weather-stat-value">{weather.pressure} hPa</div>
          </div>
          <div className="weather-stat">
            <div className="weather-stat-label">VISIBILITY</div>
            <div className="weather-stat-value">{weather.visibility ? `${(weather.visibility / 1000).toFixed(1)} km` : "—"}</div>
          </div>
          <div className="weather-stat">
            <div className="weather-stat-label">UV INDEX</div>
            <div className="weather-stat-value">{weather.uvi ?? "—"}</div>
          </div>
          <div className="weather-stat">
            <div className="weather-stat-label">CLOUDS</div>
            <div className="weather-stat-value">{weather.clouds}%</div>
          </div>
        </div>
      </div>

      {weather.alerts?.length > 0 && (
        <>
          <div className="section-header">
            <span className="section-id">⚠</span>
            <span className="section-title" style={{ color: "var(--accent-red)" }}>SEVERE ALERTS</span>
            <div className="section-line" />
          </div>
          {weather.alerts.map((alert, i) => (
            <div key={i} className="alert-banner">
              <div className="alert-title">🚨 {alert.event}</div>
              <div className="alert-desc">{alert.description?.slice(0, 200)}...</div>
            </div>
          ))}
        </>
      )}

      {forecast.length > 0 && (
        <>
          <div className="section-header">
            <span className="section-id">02</span>
            <span className="section-title">3-DAY FORECAST</span>
            <div className="section-line" />
          </div>
          {forecast.slice(0, 3).map((day, i) => (
            <div key={i} className="forecast-row">
              <div className="forecast-day">{getDayName(day.dt)}</div>
              <div className="forecast-icon">{getIcon(day.weather?.[0]?.icon)}</div>
              <div style={{ fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--text-secondary)", flex: 1, textAlign: "center" }}>
                {day.weather?.[0]?.description}
              </div>
              <div className="forecast-temps">
                <span className="forecast-hi">{Math.round(day.temp?.max)}°</span>
                <span className="forecast-lo"> / {Math.round(day.temp?.min)}°</span>
              </div>
            </div>
          ))}
        </>
      )}

      <div className="tab-source">
        SOURCES: OPENWEATHERMAP API · WINDY.COM EMBED — PUBLIC DATA
      </div>
    </div>
  );
}
