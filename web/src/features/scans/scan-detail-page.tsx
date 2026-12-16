import { Link, Navigate, useParams } from "react-router-dom"

import { PageHeader } from "@/components/layout/page-header"
import { StatCard } from "@/components/domain/stat-card"
import { SeverityBadge } from "@/components/domain/severity-badge"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useMockStore } from "@/hooks/use-mock-store"
import { cleanRepoFilePath } from "@/lib/scanner"
import { relativeTime, severityLabels } from "@/lib/format"
import { getFindingsForRepository } from "@/mocks"
import type { Severity } from "@/mocks/types"

export function ScanDetailPage() {
  const { scanId = "" } = useParams()
  const { getScanById, getRepositoryById } = useMockStore()
  const scan = getScanById(scanId)

  if (!scan) {
    return <Navigate to="/scans" replace />
  }

  const repo = getRepositoryById(scan.repositoryId)
  const isLive = scan.source === "live"
  const fixtureFindings = getFindingsForRepository(scan.repositoryId).slice(0, 5)
  const liveFindings = scan.liveFindings ?? []
  const hiddenCount =
    isLive && scan.totalFindings > liveFindings.length
      ? scan.totalFindings - liveFindings.length
      : 0

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Scans", href: "/scans" },
          { label: scan.id },
        ]}
        title={scan.repositoryLabel}
        description={
          isLive && scan.repoUrl
            ? `${scan.repoUrl}${scan.branch ? ` · ${scan.branch}` : ""} · ${relativeTime(scan.createdAt)}`
            : `Scan ${scan.id} · ${relativeTime(scan.createdAt)}`
        }
        actions={
          <div className="flex items-center gap-2">
            {isLive ? (
              <Badge variant="outline" className="border-primary/40 text-primary">
                Live scan
              </Badge>
            ) : null}
            <Badge variant="secondary" className="capitalize">
              {scan.status}
            </Badge>
          </div>
        }
      />

      <section className="helio-stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Security score" value={scan.securityScore} />
        <StatCard label="Findings" value={scan.totalFindings} />
        <StatCard label="Files" value={scan.filesScanned} />
        <StatCard
          label="Duration"
          value={`${scan.scanDurationSeconds}s`}
          hint={`${scan.dependenciesScanned} dependencies`}
        />
      </section>

      {isLive && scan.findingsSummary ? (
        <Card className="bg-card/90">
          <CardHeader>
            <CardTitle className="text-base">Severity breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(["critical", "high", "medium", "low"] as Severity[]).map(
              (severity) => (
                <span
                  key={severity}
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-xs"
                >
                  <SeverityBadge severity={severity} />
                  <span className="font-mono font-medium tabular-nums">
                    {scan.findingsSummary?.[severity] ?? 0}
                  </span>
                  <span className="text-muted-foreground">
                    {severityLabels[severity]}
                  </span>
                </span>
              )
            )}
          </CardContent>
        </Card>
      ) : null}

      {isLive && scan.scanners?.length ? (
        <Card className="bg-card/90">
          <CardHeader>
            <CardTitle className="text-base">Scanners</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="ps-6">Tool</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Findings</TableHead>
                  <TableHead className="pe-6">Duration</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scan.scanners.map((runner) => (
                  <TableRow key={runner.name}>
                    <TableCell className="ps-6 font-medium">{runner.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {runner.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">
                      {runner.findingsCount}
                    </TableCell>
                    <TableCell className="pe-6 font-mono text-xs text-muted-foreground">
                      {(runner.durationMs / 1000).toFixed(1)}s
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      <Card className="bg-card/90">
        <CardHeader>
          <CardTitle className="text-base">
            {isLive ? "Findings from this scan" : "Findings preview"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLive
            ? liveFindings.map((finding) => (
                <article
                  key={finding.id}
                  className="space-y-2 border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-sm font-medium leading-snug">
                        {finding.title}
                      </h3>
                      <p className="font-mono text-xs text-muted-foreground">
                        {cleanRepoFilePath(finding.file)}:{finding.line}
                      </p>
                    </div>
                    <SeverityBadge severity={finding.severity} />
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {finding.description}
                  </p>
                  <p className="text-sm text-foreground/90">
                    <span className="font-medium">Fix: </span>
                    {finding.recommendation}
                  </p>
                </article>
              ))
            : fixtureFindings.map((finding) => (
                <div
                  key={finding.id}
                  className="flex flex-col gap-2 border-b border-border pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <Link
                      to={`/findings/${finding.id}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {finding.title}
                    </Link>
                    <p className="font-mono text-xs text-muted-foreground">
                      {finding.file}:{finding.line}
                    </p>
                  </div>
                  <SeverityBadge severity={finding.severity} />
                </div>
              ))}

          {isLive && liveFindings.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No security issues were reported for this repository.
            </p>
          ) : null}

          {hiddenCount > 0 ? (
            <p className="text-xs text-muted-foreground">
              {hiddenCount} additional finding{hiddenCount === 1 ? "" : "s"} not
              shown in the preview — connect the full workspace to view all results.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {repo && !isLive ? (
        <p className="text-sm text-muted-foreground">
          <Link
            to={`/repositories/${repo.id}`}
            className="font-mono text-foreground underline-offset-4 hover:underline"
          >
            Open repository
          </Link>{" "}
          for full findings, PRs, and scan history.
        </p>
      ) : null}
    </div>
  )
}