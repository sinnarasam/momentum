import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { getActiveSessionId } from "@/lib/session/active";
import { submitAnswers, generateResult } from "@/app/actions/session";
import { getQuestionsByStage } from "@/data/questions";
import { StatusBar } from "@/components/momentum/status-bar";
import { AppHeader, StepCounter } from "@/components/momentum/app-header";
import { OptionPill } from "@/components/momentum/option-pill";
import type { Persona } from "@/lib/schemas/persona";
import type { Axis } from "@/lib/schemas/question";

const AXIS_LABEL: Record<Axis, string> = {
  interest: "INTEREST",
  environment: "ENVIRONMENT",
  values: "VALUES",
  personality: "PERSONALITY",
};

async function fetchPersona(session_id: string): Promise<Persona> {
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
  const { data } = await admin
    .from("quiz_session")
    .select("persona")
    .eq("id", session_id)
    .single();
  return (data?.persona ?? "C") as Persona;
}

async function submitOption(formData: FormData) {
  "use server";
  const session_id = await getActiveSessionId();
  if (!session_id) redirect("/");

  const stage = Number(formData.get("stage")) as 1 | 2 | 3;
  const step = Number(formData.get("step"));
  const question_id = String(formData.get("question_id"));
  const option_id = String(formData.get("option_id"));

  await submitAnswers({
    session_id,
    stage,
    answers: [{ question_id, option_id }],
  });

  const stageQuestions = getQuestionsByStage(stage);
  const isLast = step >= stageQuestions.length;

  if (isLast) {
    await generateResult(session_id, stage);
    redirect(`/result/${session_id}`);
  }
  redirect(`/quiz/${stage}/${step + 1}`);
}

type Params = Promise<{ stage: string; step: string }>;

export default async function SurveyCardPage({ params }: { params: Params }) {
  const { stage: rawStage, step: rawStep } = await params;
  const stage = Number(rawStage);
  const step = Number(rawStep);

  if (![1, 2, 3].includes(stage) || step < 1) {
    redirect("/");
  }

  const session_id = await getActiveSessionId();
  if (!session_id) {
    redirect("/quiz/persona");
  }

  const stageQuestions = getQuestionsByStage(stage as 1 | 2 | 3);
  const total = stageQuestions.length;

  if (step > total) {
    redirect("/");
  }

  const question = stageQuestions[step - 1];
  const persona = await fetchPersona(session_id);
  const prompt = question.prompt_ko[persona];
  const progressWidth = (step / total) * 100;

  return (
    <div className="flex min-h-dvh flex-col">
      <StatusBar />
      <AppHeader
        left={
          <a
            href={step > 1 ? `/quiz/${stage}/${step - 1}` : "/quiz/persona"}
            aria-label="Back"
          >
            <ArrowLeft className="h-6 w-6 text-m-ink" />
          </a>
        }
        right={<StepCounter current={step} total={total} />}
      />
      <div className="h-1 w-full bg-m-hairline-soft">
        <div
          className="h-full bg-m-ink transition-[width] duration-300"
          style={{ width: `${progressWidth}%` }}
        />
      </div>
      <main className="flex flex-1 flex-col gap-8 px-6 pb-8 pt-8">
        <div className="flex flex-col gap-4">
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            {AXIS_LABEL[question.axis]}
          </span>
          <h1 className="text-[28px] font-medium leading-[1.3] tracking-[-0.4px] text-m-ink">
            {prompt}
          </h1>
        </div>
        <form action={submitOption} className="flex flex-col gap-3">
          <input type="hidden" name="stage" value={stage} />
          <input type="hidden" name="step" value={step} />
          <input type="hidden" name="question_id" value={question.id} />
          {question.options.map((opt) => (
            <OptionPill key={opt.id} name="option_id" value={opt.id}>
              {opt.label_ko}
            </OptionPill>
          ))}
        </form>
      </main>
    </div>
  );
}
