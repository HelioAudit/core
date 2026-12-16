import { reportKindLabel } from "@/lib/reports/catalog"
import type { Finding, ReportKind, SecurityReport, Severity, SbomComponent } from "@/mocks/types"

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"]

export type ReportDisplayContext = {
  workspaceName: string
  securityScore: number
  severitySummary: Record<Severity, number>
  openFindings: Finding[]
  sbomComponents: SbomComponent[]
}

function severityPhrase(summary: Record<Severity, number>) {
  return SEVERITY_ORDER.filter((s) => summary[s] > 0)
    .map((s) => `${summary[s]} ${s}`)
    .join(", ")
}

function isLegacyThinSummary(summary: string) {
  return /^Snapshot with \d+ open finding/i.test(summary) || summary.length < 72
}

export function summarySectionTitle(kind?: ReportKind) {
  switch (kind) {
    case "finding_detail":
      return "Report overview"
    case "weekly_digest":
      return "Digest overview"
    case "compliance_sbom":
      return "Compliance overview"
    default:
      return "Executive summary"
  }
}

/** User-facing overview — upgrades old localStorage reports and thin one-liners. */
export function buildReportOverview(
  report: SecurityReport,
  ctx: ReportDisplayContext
): string {
  const kind = report.kind ?? "executive"
  const severity = severityPhrase(ctx.severitySummary)
  const typeLabel = reportKindLabel(kind).toLowerCase()

  if (!isLegacyThinSummary(report.summary)) {
    return report.summary
  }

  const parts = [
    `${ctx.workspaceName} · workspace security score ${ctx.securityScore}/100.`,
    `This ${typeLabel} covers ${report.repositoriesIncluded} repositories with ${report.openFindings} open findings (${report.criticalCount} critical).`,
  ]

  if (severity) {
    parts.push(`Current severity mix: ${severity}.`)
  }

  if (kind === "compliance_sbom") {
    parts.push(
      `${ctx.sbomComponents.length} components tracked in the SBOM inventory for license and supply-chain review.`
    )
  } else if (kind === "weekly_digest") {
    parts.push(
      "Highlights scan activity, merge-gate blocks, and new issues since the last digest."
    )
  } else if (kind === "finding_detail") {
    parts.push(
      "Detailed finding records below include file paths, impact, and remediation guidance."
    )
  } else {
    parts.push(
      "Leadership should prioritize critical items before the next release train."
    )
  }

  return parts.join(" ")
}

export function findingsForReportPreview(
  openFindings: Finding[],
  limit = 12
) {
  const sortWeight: Record<Severity, number> = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1,
  }

  return [...openFindings]
    .sort((a, b) => sortWeight[b.severity] - sortWeight[a.severity])
    .slice(0, limit)
}

export function sbomPreviewRows(components: SbomComponent[], limit = 8) {
  return [...components]
    .sort((a, b) => b.vulnerabilityCount - a.vulnerabilityCount)
    .slice(0, limit)
}