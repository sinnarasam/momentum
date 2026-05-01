import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Share2 } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { StatusBar } from "@/components/momentum/status-bar";
import { AppHeader } from "@/components/momentum/app-header";
import { ColorBlock, type BlockTone } from "@/components/momentum/color-block";
import { ProfileChip } from "@/components/momentum/profile-chip";
import { getJobBySlug } from "@/data/jobs";
import type { JobCategory } from "@/lib/schemas/job";
import type { Recommendation } from "@/lib/schemas/result";

const CATEGORY_TO_TONE: Record<JobCategory, BlockTone> = {
  design: "pink",
  engineering: "coral",
  data: "mint",
  business: "cream",
  content: "lilac",
  operations: "coral",
  research: "lilac",
  education: "cream",
  service: "lime",
  creative: "pink",
};

const RELATED: Record<JobCategory, string[]> = {
  design: ["UX 디자이너", "모션 디자이너", "디자인 시스템"],
  engineering: ["모바일 엔지니어", "DevOps", "QA 엔지니어"],
  data: ["데이터 엔지니어", "BI 분석가", "Analytics 엔지니어"],
  business: ["사업 개발", "운영 매니저", "재무 분석가"],
  content: ["에디터", "카피라이터", "테크 라이터"],
  research: ["시장 조사", "사이언티스트", "정성 리서처"],
  operations: ["프로젝트 매니저", "공급망", "오피스 매니저"],
  service: ["상담사", "리테일 매니저", "CS 에이전트"],
  education: ["교사", "교수설계자", "에듀테크"],
  creative: ["사진작가", "아트 디렉터", "사운드 디자이너"],
};

function formatNextSteps(text: string): string {
  // next_steps_ko like "포트폴리오 1~3개 정리, Figma 숙련, 스타트업 인턴/주니어 포지션 지원."
  // → "01  포트폴리오...\n02  Figma...\n03  스타트업..."
  const items = text
    .replace(/\.$/, "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return items
    .map((item, i) => `${String(i + 1).padStart(2, "0")}  ${item}`)
    .join("\n");
}

type Params = Promise<{ sessionId: string; jobSlug: string }>;

export default async function JobDetailPage({ params }: { params: Params }) {
  const { sessionId, jobSlug } = await params;

  const job = getJobBySlug(jobSlug);
  if (!job) notFound();

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
  const { data: latest } = await admin
    .from("result")
    .select("recommendations")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  const recs = ((latest?.recommendations ?? []) as unknown as Recommendation[]);
  const myRec = recs.find((r) => r.job_slug === jobSlug);
  const reasoning = myRec?.reasoning_ko ?? job.summary_ko;

  const tone = CATEGORY_TO_TONE[job.category];
  const related = RELATED[job.category] ?? [];

  return (
    <div className="flex min-h-dvh flex-col">
      <StatusBar />
      <AppHeader
        left={
          <Link href={`/result/${sessionId}`} aria-label="Back">
            <ArrowLeft className="h-6 w-6 text-m-ink" />
          </Link>
        }
        right={
          <button type="button" aria-label="Share">
            <Share2 className="h-5 w-5 text-m-ink" />
          </button>
        }
      />
      <ColorBlock
        tone={tone}
        className="flex flex-col items-start gap-3.5 px-6 pb-10 pt-8"
      >
        <span className="font-mono text-[12px] font-medium tracking-[1.2px]">
          {job.category.toUpperCase()}
        </span>
        <h1 className="text-[36px] font-semibold leading-[1.1] tracking-[-0.7px]">
          {job.name_ko}
        </h1>
        <p className="text-[15px] font-normal leading-[1.5] tracking-[-0.1px]">
          {job.summary_ko}
        </p>
      </ColorBlock>
      <main className="flex flex-col gap-6 px-6 pb-8 pt-7">
        <section className="flex flex-col gap-2.5">
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            WHY THIS FITS
          </span>
          <p className="text-[15px] font-normal leading-[1.6] tracking-[-0.1px] text-m-ink">
            {reasoning}
          </p>
        </section>
        <section className="flex flex-col gap-2.5">
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            NEXT STEPS
          </span>
          <p className="whitespace-pre-line text-[15px] font-medium leading-[1.8] tracking-[-0.1px] text-m-ink">
            {formatNextSteps(job.next_steps_ko)}
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            RELATED
          </span>
          <div className="flex flex-wrap gap-1.5">
            {related.map((r) => (
              <ProfileChip key={r}>{r}</ProfileChip>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
