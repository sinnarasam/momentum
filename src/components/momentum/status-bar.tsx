type Props = {
  tone?: "light" | "dark";
  time?: string;
};

export function StatusBar({ tone = "light", time = "9:41" }: Props) {
  const text = tone === "dark" ? "text-m-canvas" : "text-m-ink";
  return (
    <div className={`flex h-[62px] items-center justify-end px-6 ${text}`}>
      <span className="text-[14px] font-semibold tabular-nums">{time}</span>
    </div>
  );
}
