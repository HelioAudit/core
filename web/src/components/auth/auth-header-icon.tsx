import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type AuthHeaderIconProps = {
  icon: LucideIcon;
  size?: "md" | "lg";
  className?: string;
};

export function AuthHeaderIcon({
  icon: Icon,
  size = "md",
  className,
}: AuthHeaderIconProps) {
  const large = size === "lg";
  return (
    <div
      className={cn(
        "relative mx-auto mb-6 flex items-center justify-center",
        large ? "size-28" : "size-20",
        className,
      )}
    >
      <span className="absolute inset-0 rounded-full border border-primary/15" />
      <span className="absolute inset-[12%] rounded-full border border-primary/30 shadow-[0_0_30px_-6px_var(--primary)]" />
      <span className="absolute inset-[24%] rounded-full border border-primary/60 bg-primary/[0.06]" />
      <Icon
        className={cn("relative text-primary", large ? "size-10" : "size-7")}
        strokeWidth={large ? 2.4 : 1.8}
        aria-hidden
      />
    </div>
  );
}