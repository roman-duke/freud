import z from "zod";

// This is to be used with react-hook-form for data validation
const baseQuestionSchema = z.object({
  description: z
    .string()
    .min(5, { error: "Question description is too short!" }),
  timeLimit: z.number().min(15).max(60),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  availableHints: z.array(z.string()).min(1).max(2).optional(),
});

const questionSchema = z.discriminatedUnion("type", [
  baseQuestionSchema.extend({
    type: z.literal("multipleChoice"),
    options: z.array(z.string()).min(2).max(6),
    answer: z.number().min(0).max(5).nullable(),
  }),
  baseQuestionSchema.extend({
    type: z.literal("fillInBlank"),
    answer: z.string().min(1, { error: "Answer is too short" }),
  }),
  baseQuestionSchema.extend({
    type: z.literal("T/F"),
    answer: z.boolean().nullable(),
  }),
]);

export const submissionQuestionSchema = questionSchema.refine(
  (q) => {
    if (q.type === "multipleChoice" || q.type === "T/F") {
      return q.answer !== null;
    }
    return true;
  },
  {
    error: "An answer is required",
    path: ["answer"],
  },
);

export type Question = z.infer<typeof questionSchema>;

// This is ideally not meant to be here, but I shall leave it here for now
// Our utility function for creating a default question
export const defaultQuestion = (
  type: Question["type"],
  current?: Question,
): Question => {
  const base = {
    description: current?.description ?? "",
    timeLimit: current?.timeLimit ?? 30,
    difficulty: current?.difficulty ?? "EASY",
    availableHints: current?.availableHints ?? [],
  } as const;

  switch (type) {
    case "multipleChoice":
      return { ...base, type, options: ["", ""], answer: null };
    case "fillInBlank":
      return { ...base, type, answer: "" };
    case "T/F":
      return { ...base, type, answer: null };
  }
};
