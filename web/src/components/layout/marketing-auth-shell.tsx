import { GitBranch, ShieldCheck, Sparkles } from "lucide-react";
import { Outlet } from "react-router-dom";

import { AuthIntegrationsStrip } from "@/components/auth/auth-integrations-strip";
import { AuthMarketingHeroVisual } from "@/components/auth/auth-marketing-hero-visual";
import { AuthPageFooter } from "@/components/auth/auth-page-footer";
import { AuthShellHeader } from "@/components/auth/auth-shell-header";
import { cn } from "@/lib/utils";

const highlights = [
  {
    icon: ShieldCheck,
    title: "Continuous assurance",
    body: "Security signals across your development workflow.",
  },
  {
    icon: GitBranch,
    title: "Merge-gate ready",
    body: "Apply policies to Pull Requests before merging.",
  },
  {
    icon: Sparkles,
    title: "AI-assisted review",
    body: "Understand Issues and Suggestions with context.",
  },
] as const;

const shellX = "px-4 sm:px-8 md:px-10 lg:px-12 xl:px-14 2xl:px-16";
const leftPanelPadding = "pb-8 lg:pb-10 xl:pb-12";
const rightPanelPaddingX = "lg:px-8 xl:px-10";
/** Centered auth form width inside the right column (40%). */
const authFormColumn =
  "mx-auto w-full min-w-0 max-w-[420px] sm:max-w-[440px] lg:max-w-[460px]";

export function MarketingAuthShell() {
  return (
    <div className="relative flex min-h-svh w-full flex-col bg-background">
      <div className="pointer-events-none absolute inset-0 helio-auth-grid-subtle" aria-hidden />
      <div className="pointer-events-none absolute inset-0 helio-auth-glow" aria-hidden />

      <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col lg:flex-row">
        <aside
          className={cn(
            "helio-auth-panel-left hidden min-h-0 shrink-0 flex-col bg-background lg:flex lg:w-[60%] lg:border-r lg:border-border",
            shellX,
            "pt-6 sm:pt-7 lg:pt-8",
            leftPanelPadding,
          )}
        >
          <AuthShellHeader className="mb-10 xl:mb-12" />

          <div className="flex min-h-0 flex-1 flex-col justify-center">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(200px,42%)] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(240px,40%)] xl:gap-10 2xl:grid-cols-[minmax(0,1fr)_320px] 2xl:gap-12">
              <div className="min-w-0 space-y-8 xl:space-y-9">
                <div className="space-y-4 xl:space-y-5">
                  <h1 className="text-[2rem] font-semibold leading-[1.15] tracking-tight xl:text-[2.35rem] 2xl:text-[2.65rem]">
                    Ship secure software without slowing{" "}
                    <span className="text-primary">your team down.</span>
                  </h1>
                  <p className="max-w-xl text-base leading-relaxed text-muted-foreground xl:text-[17px] 2xl:text-lg">
                    Bring code review, security assurance, and engineering
                    workflows together.
                  </p>
                </div>

                <ul className="space-y-4 xl:space-y-5">
                  {highlights.map(({ icon: Icon, title, body }) => (
                    <li key={title} className="flex gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/[0.08] xl:size-12">
                        <Icon className="size-5 text-primary" aria-hidden />
                      </span>
                      <div className="min-w-0 space-y-1 pt-0.5">
                        <p className="text-[15px] font-semibold xl:text-base">
                          {title}
                        </p>
                        <p className="max-w-md text-sm leading-relaxed text-muted-foreground xl:text-[15px]">
                          {body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <AuthMarketingHeroVisual className="mx-auto w-full max-w-[320px] lg:max-w-none" />
            </div>
          </div>

          <div className="mt-8 shrink-0 pt-6 xl:mt-10">
            <AuthIntegrationsStrip />
          </div>
        </aside>

        <main className="flex min-h-0 w-full min-w-0 flex-col bg-background lg:w-[40%] lg:shrink-0">
          <AuthShellHeader
            className={cn(shellX, "pt-6 sm:pt-7 lg:hidden")}
            logoClassName="h-10 sm:h-11"
          />

          <section className={cn("pt-6 sm:pt-8 lg:hidden", shellX)}>
            <div className="space-y-3 text-center sm:space-y-4">
              <h1 className="text-[1.65rem] font-semibold leading-[1.2] tracking-tight sm:text-[2rem]">
                Ship secure software without slowing{" "}
                <span className="text-primary">your team down.</span>
              </h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                Bring code review, security assurance, and engineering
                workflows together.
              </p>
            </div>
            <AuthMarketingHeroVisual className="mx-auto mt-6 min-h-0 max-w-[200px] sm:mt-8 sm:max-w-[260px]" />
          </section>

          <div
            className={cn(
              "flex flex-1 flex-col lg:justify-center",
              shellX,
              rightPanelPaddingX,
              "pt-6 sm:pt-8 lg:pt-0",
            )}
          >
            <div className="flex flex-1 flex-col justify-center py-6 lg:py-8">
              <div className={cn("helio-auth-enter", authFormColumn)}>
                <Outlet />
              </div>
            </div>
          </div>
        </main>
      </div>

      <AuthPageFooter
        className="relative z-10 shrink-0 border-border/40 bg-background"
        innerClassName={shellX}
      />
    </div>
  );
}