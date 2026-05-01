import type { ReactNode } from "react";

export function ProfileChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-m-hairline bg-m-canvas px-3 py-1.5 text-[13px] font-medium text-m-ink">
      {children}
    </span>
  );
}
