import { ArrowRight, Crosshair, Globe, Radar } from "lucide-react"
import { Link } from "react-router-dom"

import { StatCard } from "@/components/domain/stat-card"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useMockStore } from "@/hooks/use-mock-store"
import {
  cloudThreatSignals,
  dastDomains,
  pentestCredits,
} from "@/mocks/pentest"

const pillars = [
  {
    title: "Agentic pentesting",
    description:
      "Autonomous agents map attack surfaces, chain exploits, and deliver full engagement reports.",
    href: "/pentest",
    icon: Crosshair,
  },
  {
    title: "DAST",
    description: "Continuous dynamic testing of live domains and APIs, including authenticated flows.",
    href: "/dast",
    icon: Globe,
  },
  {
    title: "Cloud threat detection",
    description: "Analyze gateway and load-balancer logs for live compromise signals.",
    href: "/cloud-threats",
    icon: Radar,
  },
]

export function AttackSurfacePage() {
  const { getPentestEngagements } = useMockStore()
  const engagements = getPentestEngagements()
  const creditsLeft = pentestCredits.total - pentestCredits.used
  const running = engagements.filter((e) => e.status === "running").length
  const dastIssues = dastDomains.reduce((n, d) => n + d.issues, 0)
  const threats = cloudThreatSignals.filter(
    (s) => s.severity === "critical" || s.severity === "high"
  ).length

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Attack surface"
        description="Pentest, DAST, and cloud runtime signals — aligned with the landing offensive security layer."
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pentest credits" value={creditsLeft} hint={`${pentestCredits.used} used`} />
        <StatCard label="Active pentests" value={running} hint="Agent engagements" />
        <StatCard label="DAST issues" value={dastIssues} hint="Live domains" />
        <StatCard label="Cloud threats" value={threats} hint="High+ severity" />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {pillars.map((item) => (
          <Card key={item.href} className="flex flex-col gap-3 p-5">
            <item.icon className="size-5 text-primary" />
            <p className="font-medium">{item.title}</p>
            <p className="flex-1 text-sm text-muted-foreground">{item.description}</p>
            <Button variant="outline" size="sm" className="w-fit" asChild>
              <Link to={item.href}>
                Open
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Card>
        ))}
      </section>
    </div>
  )
}