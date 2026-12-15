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
        "shrink-0 border-t border-border/50 text-xs text-muted-foreground",
        className,
      )}
    >
      <div
        className={cn(
          "flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:py-4",
          innerClassName,
        )}
      >
        <p className="inline-flex items-center gap-2 text-left">
          <Shield className="size-3.5 shrink-0 text-primary" aria-hidden />
          Your code. Our priority.
        </p>
        <div className="flex items-center gap-4 sm:justify-end">
          <Link to="/login" className="hover:text-foreground">
            Terms of Service
          </Link>
          <span className="h-3 w-px bg-border" aria-hidden />
          <Link to="/login" className="hover:text-foreground">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}