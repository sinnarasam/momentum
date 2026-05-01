import type { Persona } from "@/lib/schemas/persona";
import type { ScoredJob } from "./score";
import type { Recommendation } from "@/lib/schemas/result";
import { LLMExplanationResponseSchema } from "@/lib/schemas/result";
import { chatJson } from "@/lib/llm/openrouter";
import type { Answer } from "@/lib/schemas/question";
import { getQuestionById } from "@/data/questions";

function summarizeAnswers(answers: Answer[]): string {
  const lines: string[] = [];
  for (const a of answers) {
    const q = getQuestionById(a.question_id);
    if (!q) continue;
    const opt = q.options.find((o) => o.id === a.option_id);
    if (!opt) continue;
    // Use the C variant prompt (가장 중립) for the summary regardless of persona.
    lines.push(`- ${q.prompt_ko.C} → ${opt.label_ko}`);
  }
  return lines.join("\n");
}

const TONE_INSTRUCTIONS: Record<Persona, string> = {
  A: "친근한 구어체로, 너무 가볍지 않게. '~해요' 어미. 이모지 없음.",
  B: "차분하고 직설적. 결론 먼저. '~합니다' 어미.",
  C: "에디토리얼·관조적. 단언보다 관찰. 짧고 정확하게.",
};

export async function explainRecommendations(
  scored: ScoredJob[],
  answers: Answer[],
  persona: Persona,
): Promise<Recommendation[]> {
  const summary = summarizeAnswers(answers);

  const jobsForPrompt = scored.map((s) => ({
    slug: s.job.slug,
    name: s.job.name_ko,
    category: s.job.category,
    summary: s.job.summary_ko,
  }));

  const messages = [
    {
      role: "system" as const,
      content:
        `당신은 한국어 커리어 코치입니다. 사용자의 답변과 직업 정보를 받아, 각 직업이 사용자에게 왜 잘 맞을지 80~150자 분량으로 설명합니다.\n\n` +
        `톤: ${TONE_INSTRUCTIONS[persona]}\n\n` +
        `반드시 다음 JSON 형식으로만 응답:\n` +
        `{"explanations": [{"job_slug": "...", "reasoning_ko": "..."}]}\n\n` +
        `각 reasoning_ko는 사용자의 구체적 답변 한두 가지를 자연스럽게 인용해서 그 직업과 어떻게 연결되는지 보여주세요.`,
    },
    {
      role: "user" as const,
      content:
        `[사용자 답변 요약]\n${summary}\n\n` +
        `[추천된 직업 후보]\n${JSON.stringify(jobsForPrompt, null, 2)}\n\n` +
        `위 직업 각각에 대해 reasoning_ko를 만들어주세요. 응답은 \`explanations\` 배열에 ${scored.length}개 모두 포함되어야 합니다.`,
    },
  ];

  const parsed = await chatJson(LLMExplanationResponseSchema, messages);

  const reasoningBySlug = new Map(
    parsed.explanations.map((e) => [e.job_slug, e.reasoning_ko]),
  );

  return scored.map<Recommendation>((s) => ({
    job_slug: s.job.slug,
    job_name_ko: s.job.name_ko,
    job_category: s.job.category,
    score: s.score,
    reasoning_ko:
      reasoningBySlug.get(s.job.slug) ??
      // Fallback when LLM omits a slug — surface the job summary verbatim
      // so the UI never breaks.
      s.job.summary_ko,
  }));
}
