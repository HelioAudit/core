import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

type AuthFormCardProps = {
  children: ReactNode;
  className?: string;
  accent?: boolean;
  /** Flatter panel style for split auth layout (login/signup). */
  embedded?: boolean;
  back?: { to: string; label: string };
};

export function AuthFormCard({
  children,
  className,
  accent = false,
  embedded = false,
  back,
}: AuthFormCardProps) {
  return (
    <div
      className={cn(
        "w-full",
        embedded
          ? "rounded-xl border border-border/70 bg-card px-4 py-6 shadow-sm sm:px-7 sm:py-8 lg:rounded-2xl lg:px-8 lg:py-9"
          : "rounded-2xl border border-border bg-card/95 px-4 py-6 shadow-2xl shadow-black/40 sm:px-7 sm:py-7",
        className,
      )}
    >
      {accent ? (
        <span
          className="mb-3 block h-0.5 w-9 rounded-full bg-primary"
          aria-hidden
        />
      ) : null}
      {back ? (
        <Link
          to={back.to}
          className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {back.label}
        </Link>
      ) : null}
      {children}
    </div>
  );
}