import { Link, Outlet } from "react-router"
import { Shield, Sparkles, Zap } from "lucide-react"

import { HelioAuditLogo } from "@/components/layout/helio-logo"

const highlights = [
  {
    icon: Shield,
    title: "Continuous assurance",
    body: "Findings, scans, and SBOM coverage in one workspace.",
  },
  {
    icon: Zap,
    title: "Merge-gate ready",
    body: "Block risky changes before they reach production.",
  },
  {
    icon: Sparkles,
    title: "AI-guided remediation",
    body: "Prioritized fixes with context on every pull request.",
  },
] as const

export function MarketingAuthShell() {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(22rem,480px)]">
      <aside className="relative hidden overflow-hidden border-r border-border bg-card lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div
          className="pointer-events-none absolute inset-0 helio-surface opacity-80"
          aria-hidden
        />
        <div className="relative">
          <Link
            to="/login"
            className="inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="HelioAudit"
          >
            <HelioAuditLogo height={28} />
          </Link>
          <h1 className="mt-10 max-w-sm text-3xl font-semibold tracking-tight text-foreground">
            Ship secure software without slowing the team down.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            HelioAudit brings repository health, findings, and compliance into a
            single command center for engineering and security leaders.
          </p>
        </div>
        <ul className="relative mt-auto space-y-5 pt-12">
          {highlights.map((item) => (
            <li key={item.title} className="flex gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60 text-primary">
                <item.icon className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      <div className="relative flex flex-col items-center justify-center px-4 py-10 lg:px-10">
        <div
          className="pointer-events-none absolute inset-0 helio-surface lg:opacity-50"
          aria-hidden
        />
        <Link
          to="/login"
          className="relative mb-8 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          aria-label="HelioAudit"
        >
          <HelioAuditLogo height={28} />
        </Link>
        <div className="relative w-full max-w-[420px] helio-auth-enter">
          <Outlet />
        </div>
        <p className="relative mt-8 text-center text-xs text-muted-foreground">
          By continuing you agree to HelioAudit&apos;s{" "}
          <span className="text-foreground">Terms</span> and{" "}
          <span className="text-foreground">Privacy Policy</span>.
        </p>
      </div>
    </div>
  )
}