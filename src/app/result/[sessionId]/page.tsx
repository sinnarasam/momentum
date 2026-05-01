import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { StatusBar } from "@/components/momentum/status-bar";
import { AppHeader, BrandMark } from "@/components/momentum/app-header";
import { JobCard } from "@/components/momentum/job-card";
import { ProfileChip } from "@/components/momentum/profile-chip";
import { AuthSheetTrigger } from "@/components/momentum/auth-sheet";
import type { Recommendation } from "@/lib/schemas/result";

type Params = Promise<{ sessionId: string }>;

const STAGE_META: Record<
  1 | 2 | 3,
  { eyebrow: string; title: string; subhead: string }
> = {
  1: {
    eyebrow: "FIRST PASS",
    title: "잘 어울릴 수 있는 일들",
    subhead:
      "흥미·환경 답변을 바탕으로 추렸어요. 가치관 질문을 더 답하면 더 정확해집니다.",
  },
  2: {
    eyebrow: "REFINED · 2 OF 3",
    title: "조금 더 또렷해진 추천",
    subhead:
      "가치관까지 반영했습니다. 성향 질문도 답하면 더 또렷해집니다.",
  },
  3: {
    eyebrow: "REFINED · 3 OF 3",
    title: "더 또렷해진 추천",
    subhead: "흥미·환경·가치관·성향 답변을 모두 반영했습니다.",
  },
};

// Profile chips are mock for design preview — Plan 3 wires real tag-derived
// summaries from quiz_answer + tag dictionary.
const PROFILE_CHIPS_MOCK = ["안정 추구", "팀 협업", "세심한 결", "의미 우선"];

const NEXT_STAGE_LABEL: Record<1 | 2, string> = {
  1: "+ 가치관 5문항 더 답하기",
  2: "+ 성향 6문항 더 답하기",
};

export default async function ResultPage({ params }: { params: Params }) {
  const { sessionId } = await params;

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );

  const { data: latest, error } = await admin
    .from("result")
    .select("stage, recommendations, created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !latest) notFound();

  const stage = latest.stage as 1 | 2 | 3;
  const recommendations = latest.recommendations as unknown as Recommendation[];
  const meta = STAGE_META[stage];

  return (
    <div className="flex min-h-dvh flex-col">
      <StatusBar />
      <AppHeader
        left={<BrandMark />}
        right={
          <Link
            href="/quiz/persona"
            className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted"
          >
            RETAKE
          </Link>
        }
      />
      <main className="flex flex-1 flex-col gap-5 px-6 pb-5 pt-6">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            {meta.eyebrow}
          </span>
          <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.5px] text-m-ink">
            {meta.title}
          </h1>
          <p className="text-[14px] font-normal leading-[1.55] tracking-[-0.1px] text-m-ink-muted">
            {meta.subhead}
          </p>
        </div>

        {stage === 3 && (
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
              YOUR PROFILE
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PROFILE_CHIPS_MOCK.map((c) => (
                <ProfileChip key={c}>{c}</ProfileChip>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {recommendations.slice(0, 3).map((r, i) => (
            <JobCard
              key={r.job_slug}
              category={r.job_category}
              rank={String(i + 1).padStart(2, "0")}
              name={r.job_name_ko}
              reasoning={r.reasoning_ko}
              href={`/result/${sessionId}/job/${r.job_slug}`}
            />
          ))}
        </div>

        {stage < 3 && (
          <Link
            href={`/quiz/${stage + 1}/1`}
            className="flex items-center justify-center gap-2.5 rounded-full border border-m-hairline bg-m-canvas px-6 py-3.5 text-[14px] font-medium tracking-[-0.1px] text-m-ink"
          >
            {NEXT_STAGE_LABEL[stage as 1 | 2]}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        )}
      </main>
      <AuthSheetTrigger />
    </div>
  );
}
