import { z } from "zod";

export const AxisSchema = z.enum([
  "interest",
  "environment",
  "values",
  "personality",
]);
export type Axis = z.infer<typeof AxisSchema>;

export const QuestionStageSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);
export type QuestionStage = z.infer<typeof QuestionStageSchema>;

export const AnswerOptionSchema = z.object({
  id: z.string(),
  label_ko: z.string(),
  tags: z.record(z.string(), z.number()),
});
export type AnswerOption = z.infer<typeof AnswerOptionSchema>;

export const QuestionSchema = z.object({
  id: z.string(),
  axis: AxisSchema,
  stage: QuestionStageSchema,
  prompt_ko: z.object({
    A: z.string(),
    B: z.string(),
    C: z.string(),
  }),
  options: z.array(AnswerOptionSchema).min(2),
});
export type Question = z.infer<typeof QuestionSchema>;

export const AnswerSchema = z.object({
  question_id: z.string(),
  option_id: z.string(),
});
export type Answer = z.infer<typeof AnswerSchema>;
