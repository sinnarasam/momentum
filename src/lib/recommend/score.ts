import type { Answer, Question } from "@/lib/schemas/question";
import type { Job } from "@/lib/schemas/job";
import { getQuestionById } from "@/data/questions";

export type ScoredJob = {
  job: Job;
  score: number;
};

export function buildUserTagWeights(
  answers: Answer[],
  questions: Question[] = [],
): Record<string, number> {
  const tagMap: Record<string, number> = {};
  for (const ans of answers) {
    const q = questions.length
      ? questions.find((qq) => qq.id === ans.question_id)
      : getQuestionById(ans.question_id);
    if (!q) continue;
    const opt = q.options.find((o) => o.id === ans.option_id);
    if (!opt) continue;
    for (const [tag, weight] of Object.entries(opt.tags)) {
      tagMap[tag] = (tagMap[tag] ?? 0) + weight;
    }
  }
  return tagMap;
}

export function scoreJob(
  userTags: Record<string, number>,
  job: Job,
): number {
  let s = 0;
  for (const [tag, jobWeight] of Object.entries(job.score_weights)) {
    const userWeight = userTags[tag] ?? 0;
    s += userWeight * jobWeight;
  }
  return s;
}

export function topJobs(
  answers: Answer[],
  jobs: Job[],
  n = 5,
  questions?: Question[],
): ScoredJob[] {
  const userTags = buildUserTagWeights(answers, questions);
  const scored: ScoredJob[] = jobs.map((job) => ({
    job,
    score: scoreJob(userTags, job),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, n);
}
