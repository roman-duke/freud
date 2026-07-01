import z from "zod";

// Most of the schemas here are to be used for manual validation
// in the form components across this project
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
  // how the question is presented (orthogonal to `type`, the answer mechanic)
  format: z.enum(["text", "image", "rebus", "reveal"]).default("text"),
  // asset for image / rebus / reveal formats (absent for plain text)
  imageUrl: z.string().nullish(),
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
export type QuestionAnswer =
  | { type: "multipleChoice"; answer: number }
  | { type: "fillInBlank"; answer: string }
  | { type: "T/F"; answer: boolean };

export type PartialQuestionKeys = Partial<
  Record<AllKeys<Question>, string[] | undefined>
>;

export const pictionaryConfigSchema = z.object({
  drawTime: z
    .number()
    .min(60, { error: "Enter a time limit between 60 and 100" })
    .max(100, { error: "Enter a time limit between 60 and 100" }),
  customWords: z
    .array(
      z
        .string()
        .min(1, { error: "Custom word option can not be empty" })
        .max(20, { error: "One of the custom words is too long :(" }),
    )
    .min(3)
    .max(6),
  // TODO: This is to be updated to be part of the room object
  // wordSelectTime: z.number()
});

// General mode draws its words from the system bank, so instead of custom
// words the host only picks how many rounds to play (targetCycles).
export const generalPictionaryConfigSchema = pictionaryConfigSchema
  .omit({ customWords: true })
  .extend({
    targetCycles: z
      .number({ error: "Enter the number of rounds" })
      .int()
      .min(1, { error: "Play at least 1 round" })
      .max(10, { error: "You can play at most 10 rounds" }),
  });

export type PictionaryConfig = z.infer<typeof pictionaryConfigSchema>;
export type GeneralPictionaryConfig = z.infer<
  typeof generalPictionaryConfigSchema
>;
export type PartialPictonaryConfig = Partial<
  Record<AllKeys<PictionaryConfig>, string[] | undefined>
>;

// Field-level validation errors spanning both personal and general configs.
export type PictionaryFieldErrors = Partial<
  Record<"drawTime" | "customWords" | "targetCycles", string[]>
>;

// Utility type (to be extracted from here in due time)
type AllKeys<T> = T extends any ? keyof T : never;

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
    format: current?.format ?? "text",
    imageUrl: current?.imageUrl,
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
