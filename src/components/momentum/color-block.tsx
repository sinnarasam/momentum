import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BlockTone =
  | "lime"
  | "lilac"
  | "cream"
  | "pink"
  | "mint"
  | "coral"
  | "navy";

const TONE_BG: Record<BlockTone, string> = {
  lime: "bg-m-block-lime",
  lilac: "bg-m-block-lilac",
  cream: "bg-m-block-cream",
  pink: "bg-m-block-pink",
  mint: "bg-m-block-mint",
  coral: "bg-m-block-coral",
  navy: "bg-m-block-navy",
};

const TONE_TEXT: Record<BlockTone, string> = {
  lime: "text-m-ink",
  lilac: "text-m-ink",
  cream: "text-m-ink",
  pink: "text-m-ink",
  mint: "text-m-ink",
  coral: "text-m-ink",
  // navy is dark; use inverse ink
  navy: "text-m-canvas",
};

type Props = {
  tone: BlockTone;
  children: ReactNode;
  className?: string;
};

/**
 * Full-bleed (within parent) color block. Use as a top-level section to
 * pop the editorial canvas into a saturated panel.
 */
export function ColorBlock({ tone, children, className }: Props) {
  return (
    <section className={cn("w-full", TONE_BG[tone], TONE_TEXT[tone], className)}>
      {children}
    </section>
  );
}
