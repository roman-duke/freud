-- Idempotent / re-runnable: safe to apply to local and Railway.
-- Apply with:  psql "$DATABASE_URL" -f src/db/migrations/001_add_question_format.sql

BEGIN;

ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS format TEXT NOT NULL DEFAULT 'text';

ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS image_url TEXT;

-- allowed presentation formats (drop-then-add so re-running doesn't error)
ALTER TABLE questions DROP CONSTRAINT IF EXISTS questions_format_check;
ALTER TABLE questions
  ADD CONSTRAINT questions_format_check
  CHECK (format IN ('text', 'image', 'rebus', 'reveal'));

-- a visual format must carry an image (guards against a blank image question on screen)
ALTER TABLE questions DROP CONSTRAINT IF EXISTS image_required_for_visual;
ALTER TABLE questions
  ADD CONSTRAINT image_required_for_visual
  CHECK (format = 'text' OR image_url IS NOT NULL);

COMMIT;
