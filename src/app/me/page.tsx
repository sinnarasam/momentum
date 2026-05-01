import Link from "next/link";
import { Pencil } from "lucide-react";
import { StatusBar } from "@/components/momentum/status-bar";
import { AppHeader, BrandMark } from "@/components/momentum/app-header";
import { SavedResultRow } from "@/components/momentum/job-card";

// Plan 3 wires real auth + saved results query. For Plan 2 design preview,
// MOCK shows the screen exactly as designed.
const MOCK = {
  email: "you@example.com",
  persona: { key: "B", label: "커리어 전환" },
  savedResults: [
    { title: "데이터 분석가 · 외 4개", href: "/result/mock-session-1" },
    { title: "프로덕트 디자이너 · 외 4개", href: "/result/mock-session-2" },
    { title: "프로덕트 매니저 · 외 4개", href: "/result/mock-session-3" },
  ],
};

export default function MyPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <StatusBar />
      <AppHeader left={<BrandMark />} />
      <main className="flex flex-1 flex-col gap-6 px-6 pb-8 pt-4">
        <section className="flex flex-col gap-1.5">
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            ME
          </span>
          <h1 className="text-[18px] font-medium tracking-[-0.2px] text-m-ink">
            {MOCK.email}
          </h1>
        </section>
        <section className="flex items-center justify-between gap-4 rounded-3xl bg-m-block-lilac p-5 text-m-ink">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[12px] font-medium tracking-[1.2px]">
              MY PERSONA
            </span>
            <span className="text-[18px] font-semibold tracking-[-0.2px]">
              {MOCK.persona.key} · {MOCK.persona.label}
            </span>
          </div>
          <button type="button" aria-label="Edit persona">
            <Pencil className="h-[18px] w-[18px]" />
          </button>
        </section>
        <section className="flex flex-col gap-3">
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            SAVED RESULTS · {MOCK.savedResults.length}
          </span>
          <div className="flex flex-col">
            {MOCK.savedResults.map((s, i) => (
              <SavedResultRow
                key={s.href}
                title={s.title}
                href={s.href}
                first={i === 0}
              />
            ))}
          </div>
        </section>
        <div className="mt-2 flex flex-col items-center gap-3.5">
          <Link
            href="/quiz/persona"
            className="flex w-full items-center justify-center rounded-full bg-m-ink px-7 py-4 text-[15px] font-semibold tracking-[-0.1px] text-m-canvas"
          >
            새로 풀기
          </Link>
          <button
            type="button"
            className="text-[13px] tracking-[-0.1px] text-m-ink-muted underline"
          >
            로그아웃
          </button>
        </div>
      </main>
    </div>
  );
}
