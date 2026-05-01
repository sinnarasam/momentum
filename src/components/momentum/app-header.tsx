import type { ReactNode } from "react";

type Props = {
  left?: ReactNode;
  right?: ReactNode;
};

export function AppHeader({ left, right }: Props) {
  return (
    <header className="flex h-14 items-center justify-between px-6">
      <div className="flex items-center gap-4 min-w-0">{left}</div>
      <div className="flex items-center gap-3">{right}</div>
    </header>
  );
}

/**
 * Common slot helpers — keep header content consistent across screens.
 */
export function BrandMark() {
  return (
    <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink">
      NARA MOMENTUM
    </span>
  );
}

export function HeaderAction({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[12px] font-medium tracking-[1.2px] text-m-ink-muted">
      {children}
    </span>
  );
}

export function StepCounter({ current, total }: { current: number; total: number }) {
  const fmt = (n: number) => String(n).padStart(2, "0");
  return (
    <span className="font-mono text-[12px] font-medium tracking-[0.6px] text-m-ink-muted tabular-nums">
      {fmt(current)} / {fmt(total)}
    </span>
  );
}
