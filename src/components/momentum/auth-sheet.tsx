"use client";

import { useState } from "react";
import { LogIn } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { SaveBanner } from "./save-banner";

/**
 * Composite UI: bottom save banner + bottom-sheet auth modal.
 *
 * Plan 3 wires the actual signup/login (Supabase Auth + attachToUser).
 * For Plan 2 this is UI-only — buttons don't submit yet.
 */
export function AuthSheetTrigger() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <SaveBanner onClick={() => setOpen(true)} />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-[24px] border-0 bg-m-canvas p-0"
        >
          <SheetTitle className="sr-only">결과 저장하기</SheetTitle>
          <div className="flex flex-col items-stretch gap-4 px-6 pb-8 pt-3">
            <div className="mx-auto h-1 w-9 rounded-full bg-m-hairline" />
            <div className="flex flex-col gap-1.5">
              <h2 className="text-[18px] font-semibold tracking-[-0.2px] text-m-ink">
                결과 저장하기
              </h2>
              <p className="text-[14px] font-normal leading-[1.5] tracking-[-0.1px] text-m-ink-muted">
                가입하면 결과를 마이페이지에 보관해요. 30초면 끝납니다.
              </p>
            </div>
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2.5 rounded-full border border-m-hairline bg-m-canvas py-4 text-[15px] font-medium tracking-[-0.1px] text-m-ink"
            >
              <LogIn className="h-[18px] w-[18px]" aria-hidden />
              Google로 계속하기
            </button>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-m-hairline" />
              <span className="font-mono text-[11px] font-medium tracking-[0.6px] text-m-ink-muted">
                또는
              </span>
              <div className="h-px flex-1 bg-m-hairline" />
            </div>
            <input
              type="email"
              placeholder="name@email.com"
              className="w-full rounded-md border border-m-hairline bg-m-canvas px-[18px] py-3.5 text-[15px] tracking-[-0.1px] text-m-ink placeholder:text-m-ink-muted focus:outline-none focus:ring-2 focus:ring-m-ink/30"
            />
            <button
              type="button"
              className="w-full rounded-full bg-m-ink py-4 text-[15px] font-semibold tracking-[-0.1px] text-m-canvas"
            >
              이메일로 계속하기
            </button>
            <button
              type="button"
              className="self-center text-[13px] tracking-[-0.1px] text-m-ink-muted"
            >
              이미 가입했나요?  로그인 →
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
