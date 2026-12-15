import { Shield } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

type AuthPageFooterProps = {
  className?: string;
  innerClassName?: string;
};

export function AuthPageFooter({ className, innerClassName }: AuthPageFooterProps) {
  return (
    <footer
      className={cn(
        "w-full shrink-0 border-t border-border/50 text-xs text-muted-foreground",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-full max-w-full flex-col items-center gap-3 py-4 text-center",
          "pb-[max(1rem,env(safe-area-inset-bottom))]",
          "sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-4 sm:text-left",
          innerClassName,
        )}
      >
        <p className="inline-flex items-center justify-center gap-2 sm:justify-start">
          <Shield className="size-3.5 shrink-0 text-primary" aria-hidden />
          Your code. Our priority.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:shrink-0 sm:justify-end">
          <Link
            to="/login"
            className="whitespace-nowrap hover:text-foreground"
          >
            Terms of Service
          </Link>
          <span className="hidden h-3 w-px bg-border sm:block" aria-hidden />
          <span className="text-border sm:hidden" aria-hidden>
            ·
          </span>
          <Link
            to="/login"
            className="whitespace-nowrap hover:text-foreground"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}