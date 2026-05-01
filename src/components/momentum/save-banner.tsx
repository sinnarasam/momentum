"use client";

type Props = {
  onClick?: () => void;
};

export function SaveBanner({ onClick }: Props) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-m-hairline bg-m-surface-soft px-6 py-3.5 pb-4">
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="text-[14px] font-semibold tracking-[-0.1px] text-m-ink">
          결과 저장하기
        </div>
        <div className="font-mono text-[11px] font-normal tracking-[0.2px] text-m-ink-muted">
          가입하면 마이페이지에 보관돼요
        </div>
      </div>
      <button
        type="button"
        onClick={onClick}
        className="shrink-0 rounded-full bg-m-ink px-[18px] py-2.5 text-[14px] font-semibold text-m-canvas"
      >
        가입
      </button>
    </div>
  );
}
