import { z } from "zod";

export const JobCategorySchema = z.enum([
  "design",
  "engineering",
  "data",
  "business",
  "content",
  "operations",
  "research",
  "education",
  "service",
  "creative",
]);
export type JobCategory = z.infer<typeof JobCategorySchema>;

export const JobSchema = z.object({
  slug: z.string(),
  name_ko: z.string(),
  category: JobCategorySchema,
  summary_ko: z.string(),
  next_steps_ko: z.string(),
  score_weights: z.record(z.string(), z.number()),
});
export type Job = z.infer<typeof JobSchema>;
