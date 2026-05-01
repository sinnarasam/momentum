import { z } from "zod";
import { JobCategorySchema } from "./job";

export const RecommendationSchema = z.object({
  job_slug: z.string(),
  job_name_ko: z.string(),
  job_category: JobCategorySchema,
  score: z.number(),
  reasoning_ko: z.string(),
});
export type Recommendation = z.infer<typeof RecommendationSchema>;

export const LLMExplanationItemSchema = z.object({
  job_slug: z.string(),
  reasoning_ko: z.string().min(20).max(400),
});

export const LLMExplanationResponseSchema = z.object({
  explanations: z.array(LLMExplanationItemSchema),
});
export type LLMExplanationResponse = z.infer<typeof LLMExplanationResponseSchema>;
