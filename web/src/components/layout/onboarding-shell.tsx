import { Link, Outlet } from "react-router-dom"

import { HelioAuditLogo } from "@/components/layout/helio-logo"

export function OnboardingShell() {
  return (
    <div className="relative flex min-h-svh flex-col bg-background">
      <div className="pointer-events-none absolute inset-0 helio-surface" aria-hidden />
      <header className="relative flex h-14 items-center border-b border-border/80 bg-background/80 px-4 backdrop-blur-md md:px-6">
        <Link
          to="/onboarding"
          aria-label="HelioAudit"
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <HelioAuditLogo height={24} />
        </Link>
      </header>
      <main className="relative flex flex-1 flex-col items-center px-4 py-10">
        <div className="w-full max-w-xl helio-page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  )
}