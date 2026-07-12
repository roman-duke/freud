CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  -- how it's ANSWERED
  type TEXT NOT NULL CHECK (type IN ('multipleChoice', 'T/F', 'fillInBlank')),
  -- how it's SHOWN (orthogonal to type); defaults to plain text
  format TEXT NOT NULL DEFAULT 'text' CHECK (format IN ('text', 'image', 'rebus', 'reveal')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
  description TEXT NOT NULL,
  options TEXT[],
  answer TEXT NOT NULL,
  image_url TEXT,
  -- optional blurb shown at answer reveal (educational)
  explanation TEXT,
  time_limit INTEGER NOT NULL DEFAULT 30000,
  -- a visual format must carry an image
  CONSTRAINT image_required_for_visual CHECK (format = 'text' OR image_url IS NOT NULL)
);

CREATE INDEX idx_questions_category ON questions(category);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);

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
