BEGIN;

-- Append-only product-analytics log (Pixveal attempts, Linarov sketches,
-- account-interest, …)
CREATE TABLE IF NOT EXISTS analytics_events (
  id          BIGSERIAL PRIMARY KEY,
  event_type  TEXT NOT NULL,
  brand       TEXT NOT NULL,
  entity_id   TEXT,
  properties  JSONB NOT NULL DEFAULT '{}',
  device_id   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_type_time
  ON analytics_events (event_type, created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_events_brand_time
  ON analytics_events (brand, created_at);

COMMIT;
