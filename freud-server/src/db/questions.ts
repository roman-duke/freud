import pool from ".";
import { questionSchema, Question } from "../schemas/question";

type FetchQuestionsParams = {
  categories: string[];
  difficulty?: "EASY" | "MEDIUM" | "HARD" | undefined;
  count: number;
};

export async function fetchQuestions({
  categories,
  difficulty,
  count,
}: FetchQuestionsParams): Promise<Question[]> {
  const query = difficulty
    ? `SELECT * FROM questions WHERE category = ANY($1) AND difficulty = $2 ORDER BY RANDOM() LIMIT $3`
    : `SELECT * FROM questions WHERE category = ANY($1) ORDER BY RANDOM() LIMIT $2`;

  const params = difficulty
    ? [categories, difficulty, count]
    : [categories, count];

  const { rows } = await pool.query(query, params);

  return rows.map(hydrateQuestion);
}

function hydrateQuestion(row: Record<string, unknown>): Question {
  const rawAnswer = row.answer as string;
  const type = row.type as string;

  let answer: string | number | boolean = rawAnswer;
  if (type === "multipleChoice") {
    answer = parseInt(rawAnswer, 10);
  } else if (type === "T/F") {
    answer = rawAnswer === "true";
  }

  const parsed = questionSchema.parse({
    type: row.type,
    description: row.description,
    difficulty: row.difficulty,
    timeLimit: row.time_limit,
    options: row.options ?? undefined,
    answer,
  });

  return parsed;
}
