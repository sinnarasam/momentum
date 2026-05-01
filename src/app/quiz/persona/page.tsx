import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createSession } from "@/app/actions/session";
import { setActiveSessionId } from "@/lib/session/active";
import { StatusBar } from "@/components/momentum/status-bar";
import { AppHeader } from "@/components/momentum/app-header";

const CARDS = [
  {
    key: "A" as const,
    subtitle: "진로 탐색",
    title: "처음으로 진로를 정하는 중",
    desc: "친근한 톤, 진입 직무 위주로 보여드려요.",
    bg: "bg-m-block-lime",
  },
  {
    key: "B" as const,
    subtitle: "커리어 전환",
    title: "지금 일에서 다음 수를 찾는 중",
    desc: "직설적인 톤, 옮길 수 있는 직무 중심으로요.",
    bg: "bg-m-block-lilac",
  },
  {
    key: "C" as const,
    subtitle: "자기이해",
    title: "어떤 일에 어울릴지 궁금한",
    desc: "관조적인 톤, 탐색의 출발점으로요.",
    bg: "bg-m-block-cream",
  },
];

async function pickPersona(formData: FormData) {
  "use server";
  const persona = formData.get("persona");
  if (typeof persona !== "string" || !["A", "B", "C"].includes(persona)) {
    throw new Error("invalid persona");
  }
  const { session_id } = await createSession(persona);
  await setActiveSessionId(session_id);
  redirect("/quiz/1/1");
}

export default function PersonaPickPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <StatusBar />
      <AppHeader
        left={
          <a href="/" aria-label="Back">
            <ArrowLeft className="h-6 w-6 text-m-ink" />
          </a>
        }
      />
      <main className="flex flex-1 flex-col gap-7 px-6 pb-8 pt-4">
        <div className="flex flex-col gap-3">
          <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
            ABOUT YOU
          </span>
          <h1 className="text-[32px] font-semibold leading-[1.15] tracking-[-0.6px] text-m-ink">
            어떤 분이세요?
          </h1>
          <p className="text-[16px] font-normal leading-[1.55] tracking-[-0.2px] text-m-ink-muted">
            선택에 따라 톤과 결과 카피가 달라져요. 나중에 바꿀 수 있어요.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          {CARDS.map((c) => (
            <form key={c.key} action={pickPersona}>
              <input type="hidden" name="persona" value={c.key} />
              <button
                type="submit"
                className={`w-full ${c.bg} rounded-3xl p-6 flex items-center gap-4 text-left text-m-ink transition-opacity hover:opacity-90`}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="font-mono text-[12px] font-medium tracking-[0.4px]">
                    {c.key} · {c.subtitle}
                  </span>
                  <h3 className="text-[20px] font-semibold leading-[1.3] tracking-[-0.3px]">
                    {c.title}
                  </h3>
                  <p className="text-[14px] font-normal leading-[1.5] tracking-[-0.1px]">
                    {c.desc}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
              </button>
            </form>
          ))}
        </div>
      </main>
    </div>
  );
}
