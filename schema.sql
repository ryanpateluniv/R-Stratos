-- WorldScope Database Schema
-- PostgreSQL 15+
-- Run: psql -U postgres -d worldscope -f schema.sql

-- ════════════════════════════════════════════════
-- EXTENSIONS
-- ════════════════════════════════════════════════
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis"; -- For geospatial queries (optional, install postgis)

-- ════════════════════════════════════════════════
-- LOCATIONS TABLE
-- Stores country and city metadata
-- ════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS locations (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  type          VARCHAR(20) NOT NULL CHECK (type IN ('country', 'city', 'region')),
  country_code  CHAR(2),
  country_name  VARCHAR(255),
  capital       VARCHAR(255),
  lat           DECIMAL(9,6),
  lng           DECIMAL(9,6),
  population    BIGINT,
  area_km2      DECIMAL(12,2),
  timezone      VARCHAR(100),
  region        VARCHAR(100),
  subregion     VARCHAR(100),
  languages     JSONB DEFAULT '{}',
  currencies    JSONB DEFAULT '{}',
  flag_url      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_locations_name_type ON locations(name, type);
CREATE INDEX idx_locations_country_code ON locations(country_code);
CREATE INDEX idx_locations_coords ON locations(lat, lng);

-- ════════════════════════════════════════════════
-- EVENTS TABLE
-- Stores cached global events from GDELT/news feeds
-- ════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS events (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id   TEXT UNIQUE,          -- URL or GDELT event ID
  title         TEXT NOT NULL,
  description   TEXT,
  url           TEXT,
  category      VARCHAR(50) CHECK (category IN ('conflict', 'political', 'economic', 'disaster', 'general')),
  source_name   VARCHAR(255),
  source_url    TEXT,
  location_name VARCHAR(255),
  country_code  CHAR(2),
  lat           DECIMAL(9,6),
  lng           DECIMAL(9,6),
  published_at  TIMESTAMPTZ,
  fetched_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at    TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '2 hours'),
  relevance     DECIMAL(4,3) DEFAULT 0,  -- 0-1 relevance score
  sentiment     DECIMAL(4,3) DEFAULT 0,  -- -1 to 1
  tags          TEXT[] DEFAULT '{}'
);

CREATE INDEX idx_events_country ON events(country_code);
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_events_published ON events(published_at DESC);
CREATE INDEX idx_events_expires ON events(expires_at);
CREATE INDEX idx_events_coords ON events(lat, lng);

-- ════════════════════════════════════════════════
-- WEATHER_CACHE TABLE
-- ════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS weather_cache (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lat           DECIMAL(6,2) NOT NULL,  -- Rounded to reduce cache key space
  lng           DECIMAL(6,2) NOT NULL,
  location_name VARCHAR(255),
  current_data  JSONB NOT NULL,
  forecast_data JSONB DEFAULT '[]',
  alerts_data   JSONB DEFAULT '[]',
  fetched_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at    TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 minutes')
);

CREATE UNIQUE INDEX idx_weather_coords ON weather_cache(lat, lng);
CREATE INDEX idx_weather_expires ON weather_cache(expires_at);

-- ════════════════════════════════════════════════
-- WEBCAMS TABLE
-- Master list of public embeddable webcams
-- ════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS webcams (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id   TEXT UNIQUE,
  title         VARCHAR(255) NOT NULL,
  city          VARCHAR(255),
  country_code  CHAR(2),
  lat           DECIMAL(9,6),
  lng           DECIMAL(9,6),
  embed_url     TEXT,           -- NULL if not embeddable
  page_url      TEXT NOT NULL,
  source        VARCHAR(100),   -- 'earthcam', 'windy', 'youtube', etc.
  cam_type      VARCHAR(20) CHECK (cam_type IN ('live', 'timelapse', 'static', 'external')),
  is_active     BOOLEAN DEFAULT TRUE,
  last_verified TIMESTAMPTZ,
  tags          TEXT[] DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_webcams_country ON webcams(country_code);
CREATE INDEX idx_webcams_coords ON webcams(lat, lng);
CREATE INDEX idx_webcams_active ON webcams(is_active);

-- ════════════════════════════════════════════════
-- API_CACHE TABLE
-- Generic key-value cache for API responses
-- ════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS api_cache (
  cache_key     TEXT PRIMARY KEY,
  data          JSONB NOT NULL,
  fetched_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at    TIMESTAMPTZ NOT NULL,
  hit_count     INTEGER DEFAULT 0,
  source        TEXT
);

CREATE INDEX idx_api_cache_expires ON api_cache(expires_at);

-- ════════════════════════════════════════════════
-- REQUEST_LOG TABLE
-- For rate limiting and analytics
-- ════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS request_log (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  endpoint      VARCHAR(255),
  query         TEXT,
  ip_hash       VARCHAR(64),  -- Hashed for privacy
  status_code   SMALLINT,
  duration_ms   INTEGER,
  cache_hit     BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_request_log_endpoint ON request_log(endpoint);
CREATE INDEX idx_request_log_created ON request_log(created_at DESC);

-- Partition by month for performance (optional)
-- CREATE TABLE request_log_2024_01 PARTITION OF request_log
--   FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

-- ════════════════════════════════════════════════
-- FUNCTIONS & TRIGGERS
-- ════════════════════════════════════════════════

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_locations_updated_at
  BEFORE UPDATE ON locations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Cleanup expired cache entries (run as cron or pg_cron)
CREATE OR REPLACE FUNCTION cleanup_expired_cache()
RETURNS INTEGER AS $$
DECLARE
  deleted INTEGER;
BEGIN
  DELETE FROM api_cache WHERE expires_at < NOW();
  GET DIAGNOSTICS deleted = ROW_COUNT;
  DELETE FROM weather_cache WHERE expires_at < NOW();
  DELETE FROM events WHERE expires_at < NOW();
  RETURN deleted;
END;
$$ LANGUAGE plpgsql;

-- Nearby events function (requires PostGIS OR manual haversine)
CREATE OR REPLACE FUNCTION nearby_events(
  center_lat DECIMAL,
  center_lng DECIMAL,
  radius_km  INTEGER DEFAULT 500
)
RETURNS TABLE(
  id UUID, title TEXT, category VARCHAR, lat DECIMAL, lng DECIMAL, published_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT e.id, e.title, e.category, e.lat, e.lng, e.published_at
  FROM events e
  WHERE e.lat IS NOT NULL AND e.lng IS NOT NULL
    AND e.expires_at > NOW()
    -- Haversine approximation
    AND (
      6371 * ACOS(
        COS(RADIANS(center_lat)) * COS(RADIANS(e.lat)) *
        COS(RADIANS(e.lng) - RADIANS(center_lng)) +
        SIN(RADIANS(center_lat)) * SIN(RADIANS(e.lat))
      )
    ) <= radius_km
  ORDER BY e.published_at DESC
  LIMIT 50;
END;
$$ LANGUAGE plpgsql;

-- ════════════════════════════════════════════════
-- SEED DATA — Sample webcams
-- ════════════════════════════════════════════════
INSERT INTO webcams (title, city, country_code, lat, lng, embed_url, page_url, source, cam_type, is_active)
VALUES
  ('Times Square Live', 'New York', 'US', 40.758, -73.9855,
   'https://www.earthcam.com/usa/newyork/timessquare/?cam=tsstreet&embed=1',
   'https://www.earthcam.com/usa/newyork/timessquare/', 'earthcam', 'live', TRUE),
  ('Tower Bridge', 'London', 'GB', 51.5055, -0.0754,
   NULL,
   'https://www.earthcam.com/world/england/london/', 'earthcam', 'external', TRUE),
  ('Eiffel Tower', 'Paris', 'FR', 48.8584, 2.2945,
   NULL,
   'https://www.earthcam.com/world/france/paris/', 'earthcam', 'external', TRUE)
ON CONFLICT DO NOTHING;

-- ════════════════════════════════════════════════
-- VIEWS
-- ════════════════════════════════════════════════

-- Active events view
CREATE OR REPLACE VIEW active_events AS
SELECT * FROM events
WHERE expires_at > NOW()
ORDER BY published_at DESC;

-- Cache stats view
CREATE OR REPLACE VIEW cache_stats AS
SELECT
  'api_cache' AS table_name,
  COUNT(*) AS total_entries,
  COUNT(*) FILTER (WHERE expires_at > NOW()) AS active_entries,
  COUNT(*) FILTER (WHERE expires_at <= NOW()) AS expired_entries,
  SUM(hit_count) AS total_hits
FROM api_cache
UNION ALL
SELECT
  'weather_cache',
  COUNT(*),
  COUNT(*) FILTER (WHERE expires_at > NOW()),
  COUNT(*) FILTER (WHERE expires_at <= NOW()),
  0
FROM weather_cache;
