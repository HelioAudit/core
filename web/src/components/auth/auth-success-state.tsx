import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { AuthHeaderIcon } from "@/components/auth/auth-header-icon";
import { cn } from "@/lib/utils";

type AuthSuccessStateProps = {
  title: string;
  description: ReactNode;
  action: ReactNode;
  icon?: LucideIcon;
  className?: string;
};

/** Centered check + message + CTA inside an auth card (no card logo / page header). */
export function AuthSuccessState({
  title,
  description,
  action,
  icon: Icon = Check,
  className,
}: AuthSuccessStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center py-2 text-center helio-auth-enter",
        className,
      )}
    >
      <AuthHeaderIcon icon={Icon} className="mb-6 border-primary/40" />
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-8 w-full max-w-[280px]">{action}</div>
    </div>
  );
}