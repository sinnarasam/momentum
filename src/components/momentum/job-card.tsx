import Link from "next/link";
import type { JobCategory } from "@/lib/schemas/job";
import type { BlockTone } from "./color-block";

const CATEGORY_TO_TONE: Record<JobCategory, BlockTone> = {
  design: "pink",
  engineering: "coral",
  data: "mint",
  business: "cream",
  content: "lilac",
  operations: "coral",
  research: "lilac",
  education: "cream",
  service: "lime",
  creative: "pink",
};

const TONE_BG: Record<BlockTone, string> = {
  lime: "bg-m-block-lime",
  lilac: "bg-m-block-lilac",
  cream: "bg-m-block-cream",
  pink: "bg-m-block-pink",
  mint: "bg-m-block-mint",
  coral: "bg-m-block-coral",
  navy: "bg-m-block-navy",
};

type Props = {
  category: JobCategory;
  rank?: string; // "01" / "02" or "NEW"
  rankLabel?: string; // appended after category, e.g. "RESEARCH · NEW"
  name: string;
  reasoning?: string;
  href?: string;
};

/**
 * Result-screen job card. Editorial color block + category eyebrow + rank +
 * job name + LLM reasoning copy. When `href` is set, the whole card is a link.
 */
export function JobCard({ category, rank, rankLabel, name, reasoning, href }: Props) {
  const tone = CATEGORY_TO_TONE[category];
  const eyebrow = rankLabel ?? category.toUpperCase();

  const content = (
    <div className={`${TONE_BG[tone]} text-m-ink rounded-[18px] p-[18px] flex flex-col gap-2`}>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[12px] font-medium tracking-[1.2px]">
          {eyebrow}
        </span>
        {rank && (
          <span className="font-mono text-[12px] font-medium tracking-[0.6px] tabular-nums">
            {rank}
          </span>
        )}
      </div>
      <h3 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.4px]">
        {name}
      </h3>
      {reasoning && (
        <p className="text-[14px] font-normal leading-[1.5] tracking-[-0.1px]">
          {reasoning}
        </p>
      )}
    </div>
  );

  return href ? (
    <Link href={href} className="block transition-opacity hover:opacity-90">
      {content}
    </Link>
  ) : (
    content
  );
}

/**
 * MyPage saved-results row: monochrome list item with hairline divider above
 * (skip on first item via the `first` prop).
 */
type RowProps = {
  title: string;
  href: string;
  first?: boolean;
};

export function SavedResultRow({ title, href, first }: RowProps) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-between py-4 ${
        first ? "" : "border-t border-m-hairline"
      }`}
    >
      <span className="text-[15px] font-medium text-m-ink">{title}</span>
      <span aria-hidden className="text-m-ink-muted text-base">
        →
      </span>
    </Link>
  );
}
