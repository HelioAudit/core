import { FolderGit2, ShieldAlert, Siren, Sparkles } from "lucide-react"

import { StatCard } from "@/components/domain/stat-card"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { ActivityFeed } from "@/features/dashboard/activity-feed"
import { RecentFindings } from "@/features/dashboard/recent-findings"
import { RepoHealth } from "@/features/dashboard/repo-health"
import { SecurityTrendChart } from "@/features/dashboard/security-trend-chart"
import { SeverityChart } from "@/features/dashboard/severity-chart"
import { ConnectRepoDialog, ScanDialog } from "@/components/actions/mock-action-dialogs"
import { useMockStore } from "@/hooks/use-mock-store"

export function DashboardPage() {
  const {
    session,
    repositories,
    openFindings,
    getFindingsSummary,
    getWorkspaceSecurityScore,
  } = useMockStore()
  const summary = getFindingsSummary()
  const openCount = openFindings.length
  const repoCount = repositories.length
  const score = getWorkspaceSecurityScore()

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description={`Security posture for ${session.workspace.name} across ${repoCount} connected repositories.`}
        actions={
          <div className="flex gap-2">
            <ConnectRepoDialog>
              <Button variant="outline">Connect repo</Button>
            </ConnectRepoDialog>
            <ScanDialog>
              <Button>
                <Sparkles />
                Scan a repo
              </Button>
            </ScanDialog>
          </div>
        }
      />

      <section className="helio-stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Security score"
          value={score}
          hint="Average across connected repositories"
          icon={<Sparkles className="size-4" />}
        />
        <StatCard
          label="Open findings"
          value={openCount}
          hint="Deduplicated across scanners"
          icon={<ShieldAlert className="size-4" />}
        />
        <StatCard
          label="Critical"
          value={summary.critical}
          hint="Reachable issues first"
          icon={<Siren className="size-4" />}
        />
        <StatCard
          label="Repositories"
          value={repoCount}
          hint="GitHub and GitLab connected"
          icon={<FolderGit2 className="size-4" />}
        />
      </section>

      <SecurityTrendChart />

      <section className="helio-stagger grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <SeverityChart />
          <RecentFindings />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <RepoHealth />
          <ActivityFeed />
        </div>
      </section>
    </div>
  )
}
