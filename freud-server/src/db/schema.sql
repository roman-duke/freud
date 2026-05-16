CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('multipleChoice', 'T/F', 'fillInBlank')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
  description TEXT NOT NULL,
  options TEXT[],
  answer TEXT NOT NULL,
  time_limit INTEGER NOT NULL DEFAULT 30000
);

CREATE INDEX idx_questions_category ON questions(category);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
