import pool from ".";
import { questionSchema, Question } from "../schemas/question";

type FetchQuestionsParams = {
  categories: string[];
  formats?: string[] | undefined;
  difficulty?: "EASY" | "MEDIUM" | "HARD" | undefined;
  count: number;
};

export async function fetchQuestions({
  categories,
  formats,
  difficulty,
  count,
}: FetchQuestionsParams): Promise<Question[]> {
  const conditions = ["category = ANY($1)"];
  const params: unknown[] = [categories];

  if (difficulty) {
    params.push(difficulty);
    conditions.push(`difficulty = $${params.length}`);
  }
  if (formats && formats.length > 0) {
    params.push(formats);
    conditions.push(`format = ANY($${params.length})`);
  }

  params.push(count);
  const query = `SELECT * FROM questions WHERE ${conditions.join(
    " AND ",
  )} ORDER BY RANDOM() LIMIT $${params.length}`;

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
    format: row.format ?? "text",
    description: row.description,
    difficulty: row.difficulty,
    timeLimit: row.time_limit,
    options: row.options ?? undefined,
    imageUrl: row.image_url ?? undefined,
    answer,
  });

  return parsed;
}
