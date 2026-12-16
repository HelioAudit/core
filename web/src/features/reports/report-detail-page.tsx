import { Navigate, Link, useParams } from "react-router-dom"
import { Download } from "lucide-react"

import { PageHeader } from "@/components/layout/page-header"
import { StatCard } from "@/components/domain/stat-card"
import { SeverityBadge } from "@/components/domain/severity-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { relativeTime } from "@/lib/format"
import { useMockStore } from "@/hooks/use-mock-store"
import { reportKindDefinition, reportKindLabel } from "@/lib/reports/catalog"
import {
  buildReportOverview,
  findingsForReportPreview,
  sbomPreviewRows,
  summarySectionTitle,
} from "@/lib/reports/display"
import { formatExportLabel } from "@/lib/reports/export"
import type { Severity } from "@/mocks/types"

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"]

export function ReportDetailPage() {
  const { reportId = "" } = useParams()
  const {
    getReportById,
    actions,
    session,
    openFindings,
    getFindingsSummary,
    getWorkspaceSecurityScore,
    getSbomComponents,
    getRepositoryById,
  } = useMockStore()
  const report = getReportById(reportId)

  if (!report) {
    return <Navigate to="/reports" replace />
  }

  const kind = report.kind ?? "executive"
  const kindDef = reportKindDefinition(kind)
  const pdfFormat = report.formats.includes("pdf") ? "pdf" : report.formats[0]
  const severitySummary = getFindingsSummary()
  const securityScore = getWorkspaceSecurityScore()
  const sbom = getSbomComponents()

  const displayCtx = {
    workspaceName: session.workspace.name,
    securityScore,
    severitySummary,
    openFindings,
    sbomComponents: sbom,
  }

  const overview = buildReportOverview(report, displayCtx)
  const previewFindings = findingsForReportPreview(openFindings)
  const sbomRows = sbomPreviewRows(sbom)
  const showFindings =
    kind === "executive" ||
    kind === "finding_detail" ||
    kind === "weekly_digest"
  const showSbom = kind === "compliance_sbom"

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Reports", href: "/reports" },
          { label: report.id },
        ]}
        title={report.title}
        description={`${reportKindLabel(kind)} · ${relativeTime(report.createdAt)}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {pdfFormat ? (
              <Button
                size="sm"
                onClick={() => actions.exportReport(report.id, pdfFormat)}
              >
                <Download />
                Download PDF
              </Button>
            ) : null}
            {report.formats
              .filter((f) => f !== pdfFormat)
              .map((format) => (
                <Button
                  key={format}
                  variant="outline"
                  size="sm"
                  onClick={() => actions.exportReport(report.id, format)}
                >
                  {formatExportLabel(format)}
                </Button>
              ))}
          </div>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Security score" value={`${securityScore}`} />
        <StatCard label="Repositories" value={report.repositoriesIncluded} />
        <StatCard label="Open findings" value={report.openFindings} />
        <StatCard label="Critical" value={report.criticalCount} />
      </section>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>{summarySectionTitle(kind)}</CardTitle>
          <div className="flex flex-wrap gap-1.5">
            {SEVERITY_ORDER.map((sev) =>
              severitySummary[sev] > 0 ? (
                <Badge key={sev} variant="outline" className="gap-1 font-normal">
                  <SeverityBadge severity={sev} className="px-1.5 py-0 text-[10px]" />
                  {severitySummary[sev]}
                </Badge>
              ) : null
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>{overview}</p>
          {isLegacyThinSummary(report.summary) ? (
            <p className="text-xs text-muted-foreground/80">
              This report was generated with an older format; counts above reflect
              current workspace data. Regenerate the report to refresh the stored
              snapshot and PDF export metadata.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {showFindings ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>
              {kind === "finding_detail" ? "Findings in this export" : "Priority findings"}
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/findings">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Repo</TableHead>
                  <TableHead className="text-right">Severity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {previewFindings.map((finding) => (
                  <TableRow key={finding.id}>
                    <TableCell className="font-mono text-xs">
                      <Link
                        to={`/findings/${finding.id}`}
                        className="text-primary hover:underline"
                      >
                        {finding.id}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-[240px] truncate">
                      {finding.title}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {getRepositoryById(finding.repositoryId)?.fullName ??
                        finding.repositoryId}
                    </TableCell>
                    <TableCell className="text-right">
                      <SeverityBadge severity={finding.severity} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {kind === "finding_detail" ? (
              <p className="border-t border-border/60 px-6 py-3 text-xs text-muted-foreground">
                PDF and CSV exports include description, business impact, file
                locations, and recommended fixes for each row.
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {showSbom ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>SBOM sample</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/compliance">Open compliance</Link>
            </Button>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Package</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>License</TableHead>
                  <TableHead className="text-right">Vulns</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sbomRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell className="font-mono text-xs">{row.version}</TableCell>
                    <TableCell>{row.license}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {row.vulnerabilityCount}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Key points</CardTitle>
          <Badge variant="secondary">Audit ready</Badge>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed">
            {report.narrative.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What this export includes</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-2 ps-5 text-sm text-muted-foreground">
            {kindDef.includes.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">
            Available formats:{" "}
            {report.formats.map((f) => formatExportLabel(f)).join(" · ")}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

function isLegacyThinSummary(summary: string) {
  return /^Snapshot with \d+ open finding/i.test(summary) || summary.length < 72
}