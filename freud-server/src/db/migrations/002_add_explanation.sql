-- 002: add an optional explanation shown at answer reveal (educational blurb).
-- Nullable; existing rows stay NULL. Apply with:
--   psql "$DATABASE_URL" -f src/db/migrations/002_add_explanation.sql

ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS explanation TEXT;
