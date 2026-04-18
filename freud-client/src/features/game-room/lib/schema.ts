import z from "zod";

// This is to be used with react-hook-form for data validation
const baseQuestionSchema = z.object({
  description: z
    .string()
    .min(1, { error: "Enter question description!" })
    .min(5, { error: "Question description is too short!" }),
  timeLimit: z
    .number()
    .min(15, { error: "Enter a time limit between 15 and 60" })
    .max(60, { error: "Enter a time limit between 15 and 60" }),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  hint: z.string().min(5, { error: "Hint is too short" }).optional(),
});

const questionSchema = z.discriminatedUnion("type", [
  baseQuestionSchema.extend({
    type: z.literal("multipleChoice"),
    options: z
      .array(z.string().min(1, { error: "Option cannot be empty" }))
      .min(2)
      .max(6),
    answer: z.number().min(0).max(5).nullish(),
  }),
  baseQuestionSchema.extend({
    type: z.literal("fillInBlank"),
    answer: z.string().min(1, { error: "Answer is too short" }).nullish(),
  }),
  baseQuestionSchema.extend({
    type: z.literal("T/F"),
    answer: z.boolean().nullish(),
  }),
]);

export const submissionQuestionSchema = questionSchema.superRefine((q, ctx) => {
  if (q.answer === null || q.answer === undefined) {
    ctx.addIssue({
      code: "custom",
      message: "An answer is required.",
      path: ["answer"],
    });
  }

  if (!q.difficulty) {
    ctx.addIssue({
      code: "custom",
      message: "Select a difficulty",
      path: ["difficulty"],
    });
  }
});

export type Question = z.infer<typeof questionSchema>;

type AllKeys<T> = T extends any ? keyof T : never;
export type PartialQuestionKeys = Partial<
  Record<AllKeys<Question>, string[] | undefined>
>;

// This is ideally not meant to be here, but I shall leave it here for now
// Our utility function for creating a default question
export const defaultQuestion = (
  type: Question["type"],
  current?: Question,
): Question => {
  const base = {
    description: current?.description ?? "",
    timeLimit: current?.timeLimit ?? 30,
    difficulty: current?.difficulty,
    hint: current?.hint,
  } as const;

  switch (type) {
    case "multipleChoice":
      return { ...base, type, options: ["", ""] };
    case "fillInBlank":
      return { ...base, type };
    case "T/F":
      return { ...base, type };
  }
};
