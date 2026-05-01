import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ColorBlock } from "@/components/momentum/color-block";
import { StatusBar } from "@/components/momentum/status-bar";
import { AppHeader, BrandMark } from "@/components/momentum/app-header";

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <StatusBar />
      <AppHeader left={<BrandMark />} />
      <section className="flex flex-1 flex-col justify-end gap-6 px-6 pb-12 pt-10">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="inline-block h-1.5 w-1.5 rounded-full bg-m-accent-magenta"
          />
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            START YOUR QUIZ
          </span>
        </div>
        <h1 className="whitespace-pre-line text-[56px] font-semibold leading-[1.0] tracking-[-1.0px] text-m-ink">
          {"취향에 맞는\n일을 찾아요."}
        </h1>
        <p className="text-[16px] font-normal leading-[1.55] tracking-[-0.2px] text-m-ink-muted">
          1~2분 짧은 설문으로 당신의 흥미·환경·가치관에 잘 맞을 수 있는 직업을
          찾아봅니다.
        </p>
      </section>
      <ColorBlock
        tone="lime"
        className="flex flex-col items-start gap-5 px-8 py-8"
      >
        <Link
          href="/quiz/persona"
          className="inline-flex h-14 items-center gap-3 rounded-full bg-m-ink px-7 text-[18px] font-medium tracking-[-0.1px] text-m-canvas"
        >
          지금 시작하기
          <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
        </Link>
        <span className="font-mono text-[11px] font-normal tracking-[0.6px] text-m-ink">
          회원가입 없이 시작 · 약 1–2분 소요
        </span>
      </ColorBlock>
    </div>
  );
}
