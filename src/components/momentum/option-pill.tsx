"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
};

export function OptionPill({ selected, disabled, onClick, children }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex w-full items-center rounded-full px-7 py-[18px] text-left text-[16px] transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        selected
          ? "bg-m-ink text-m-canvas font-medium"
          : "bg-m-canvas text-m-ink border border-m-hairline font-normal hover:bg-m-surface-soft",
      )}
    >
      {children}
    </button>
  );
}
