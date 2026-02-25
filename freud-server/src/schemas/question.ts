import z from "zod";

// Given that I am one in charge of the frontend, I don't think having this zod schema
// for validation is necessary. For now, I shall only extract the type and not use
// this for parsing the data that we get from the frontend.
const baseQuestionSchema = z.object({
  description: z
    .string()
    .min(5, { error: "Question description is too short!" }),
  timeLimit: z.number(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
});

const questionSchema = z.discriminatedUnion("type", [
  baseQuestionSchema.extend({
    type: z.literal("multipleChoice"),
    options: z.array(z.string()).min(2).max(6),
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

export type Question = z.infer<typeof questionSchema>;
