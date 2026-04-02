import z from "zod";

// Given that I am one in charge of the frontend, I don't think having this zod schema
// for validation is strictly necessary.
const baseQuestionSchema = z.object({
  timeLimit: z.number(),
  hint: z.string().nullish(),
  description: z
    .string()
    .min(5, { error: "Question description is too short!" }),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
});

export const questionSchema = z.discriminatedUnion("type", [
  baseQuestionSchema.extend({
    type: z.literal("multipleChoice"),
    options: z.array(z.string()).min(2).max(6),
    answer: z.number().min(0).max(5),
  }),
  baseQuestionSchema.extend({
    type: z.literal("fillInBlank"),
    answer: z.string().min(1, { error: "Answer is too short" }),
  }),
  baseQuestionSchema.extend({
    type: z.literal("T/F"),
    answer: z.boolean(),
  }),
]);

export const clientQuestionSchema = questionSchema.transform((qs) => {
  const { answer: _, hint: __, ...rest } = qs;
  return { ...rest };
});

export type ClientQuestion = z.infer<typeof clientQuestionSchema>;

export type Question = z.infer<typeof questionSchema>;
