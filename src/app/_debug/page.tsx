import {
  createSession,
  submitAnswers,
  generateResult,
} from "@/app/actions/session";
import { getQuestionsByStage } from "@/data/questions";

export const dynamic = "force-dynamic";

async function runEndToEnd() {
  "use server";
  const { session_id } = await createSession("C");

  // Stage 1: pick the first option for every question.
  const stage1 = getQuestionsByStage(1);
  await submitAnswers({
    session_id,
    stage: 1,
    answers: stage1.map((q) => ({
      question_id: q.id,
      option_id: q.options[0].id,
    })),
  });

  const r = await generateResult(session_id, 1);
  return { session_id, recommendations: r.recommendations };
}

export default async function DebugPage() {
  let result: Awaited<ReturnType<typeof runEndToEnd>> | null = null;
  let error: string | null = null;
  try {
    result = await runEndToEnd();
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">/_debug — end-to-end smoke</h1>
      {error && (
        <pre className="bg-red-50 text-red-900 p-4 rounded text-sm whitespace-pre-wrap">
          {error}
        </pre>
      )}
      {result && (
        <>
          <p className="text-sm text-m-ink-muted mb-2">
            session: {result.session_id}
          </p>
          <ol className="space-y-3">
            {result.recommendations.map((r) => (
              <li
                key={r.job_slug}
                className="border border-m-hairline rounded p-4"
              >
                <div className="text-sm uppercase tracking-wide text-m-ink-muted">
                  {r.job_category} · score {r.score}
                </div>
                <div className="text-lg font-medium mt-1">{r.job_name_ko}</div>
                <p className="mt-2 text-sm">{r.reasoning_ko}</p>
              </li>
            ))}
          </ol>
        </>
      )}
    </main>
  );
}
