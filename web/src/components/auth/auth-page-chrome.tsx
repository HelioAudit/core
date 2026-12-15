import type { ReactNode } from "react";

import { AuthPageFooter } from "@/components/auth/auth-page-footer";
import { AuthShellHeader } from "@/components/auth/auth-shell-header";
import { cn } from "@/lib/utils";

/** Shared horizontal padding - logo, main, and footer align on this left edge. */
export const authPageGutter =
  "px-6 sm:px-8 lg:px-10 xl:px-12 2xl:px-14";

/** Wider content band so the layout uses more of the screen (less empty side bars). */
export const authPageFrame = "mx-auto w-full max-w-[1480px]";

type AuthPageChromeProps = {
  children: ReactNode;
};

export function AuthPageChrome({ children }: AuthPageChromeProps) {
  return (
    <div className="relative flex min-h-svh flex-col overflow-x-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 helio-auth-grid-subtle" />
      <div className="pointer-events-none absolute inset-0 helio-auth-glow" />

      <div className="relative z-10 flex flex-1 flex-col bg-background">
        <AuthShellHeader
          className={cn(
            authPageFrame,
            authPageGutter,
            "pt-6 pb-2 sm:pt-7 sm:pb-3",
          )}
        />
        {children}
      </div>

      <AuthPageFooter
        className="relative z-10 border-border/40 bg-background"
        innerClassName={cn(authPageFrame, authPageGutter)}
      />
    </div>
  );
}