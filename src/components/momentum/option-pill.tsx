import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  selected?: boolean;
  disabled?: boolean;
  /** Defaults to "submit" so the pill works inside a `<form action>`. */
  type?: "button" | "submit";
  name?: string;
  value?: string;
  children: ReactNode;
};

export function OptionPill({
  selected,
  disabled,
  type = "submit",
  name,
  value,
  children,
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled}
      name={name}
      value={value}
      className={cn(
        "flex w-full items-center rounded-full px-7 py-[18px] text-left text-[16px] transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-50",
        selected
          ? "bg-m-ink font-medium text-m-canvas"
          : "border border-m-hairline bg-m-canvas font-normal text-m-ink hover:bg-m-surface-soft",
      )}
    >
      {children}
    </button>
  );
}
