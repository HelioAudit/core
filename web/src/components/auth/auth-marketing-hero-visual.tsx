import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const checks = ["Security Check", "Code Quality", "Best Practices"] as const;

const codeLines = [
  { indent: 0, w: "58%", tone: "bg-primary/70" },
  { indent: 1, w: "70%", tone: "bg-sky-400/40" },
  { indent: 1, w: "46%", tone: "bg-muted-foreground/30" },
  { indent: 2, w: "62%", tone: "bg-primary/45" },
  { indent: 2, w: "38%", tone: "bg-muted-foreground/25" },
  { indent: 1, w: "54%", tone: "bg-sky-400/30" },
  { indent: 0, w: "30%", tone: "bg-muted-foreground/25" },
] as const;

export function AuthMarketingHeroVisual({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative aspect-[1.05/1] w-full min-h-[240px] select-none xl:min-h-[280px]",
        className,
      )}
      aria-hidden
    >
      <div className="absolute left-0 top-[20%] w-[82%] rounded-xl border border-border bg-[#0b0c0f] shadow-2xl shadow-black/50">
        <div className="flex items-center gap-2 border-b border-border/70 px-3.5 py-3">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="space-y-2.5 px-3.5 py-4">
          {codeLines.map((line, i) => (
            <div
              key={i}
              className="flex items-center"
              style={{ paddingLeft: `${line.indent * 10}%` }}
            >
              <span
                className={cn("h-2 rounded-full", line.tone)}
                style={{ width: line.w }}
              />
            </div>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 64 72"
        className="absolute right-[6%] top-[-2%] w-[38%] drop-shadow-[0_0_32px_color-mix(in_srgb,var(--primary)_45%,transparent)]"
      >
        <defs>
          <linearGradient id="helio-shield-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f3d2c" />
            <stop offset="100%" stopColor="#07140f" />
          </linearGradient>
        </defs>
        <path
          d="M32 3 L58 12 V32 C58 50 46.5 63 32 69 C17.5 63 6 50 6 32 V12 Z"
          fill="url(#helio-shield-fill)"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M21 36 L29 44 L44 27"
          fill="none"
          stroke="#ffffff"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <ul className="absolute bottom-[2%] right-0 flex w-[54%] flex-col gap-3 rounded-xl border border-border bg-card/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-sm">
        {checks.map((label) => (
          <li
            key={label}
            className="flex items-center gap-2.5 text-xs font-medium text-foreground/90 xl:text-sm"
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15">
              <Check className="size-3 text-primary" strokeWidth={3.5} />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}