import { reportKindDefinition } from "@/lib/reports/catalog"
import type { ReportFormat, ReportKind, SecurityReport } from "@/mocks/types"
import type { Finding, SbomComponent } from "@/mocks/types"

type BuildReportInput = {
  kind: ReportKind
  formats: ReportFormat[]
  workspaceName: string
  openFindings: Finding[]
  repositoriesIncluded: number
  sbomComponents: SbomComponent[]
}

function criticalCount(findings: Finding[]) {
  return findings.filter((f) => f.severity === "critical").length
}

function titleForKind(kind: ReportKind, workspaceName: string) {
  const def = reportKindDefinition(kind)
  switch (kind) {
    case "executive":
      return `${workspaceName} — executive risk summary`
    case "weekly_digest":
      return `Weekly security digest · ${workspaceName}`
    case "compliance_sbom":
      return `SBOM & license compliance snapshot`
    default:
      return `${def.label} · ${workspaceName}`
  }
}

function narrativeForKind(
  kind: ReportKind,
  open: Finding[],
  sbom: SbomComponent[]
): string[] {
  const critical = open.filter((f) => f.severity === "critical")
  switch (kind) {
    case "executive":
      return [
        critical.length
          ? `${critical.length} critical finding(s) need leadership attention before release.`
          : "No critical findings are open in the workspace.",
        "Severity-weighted metrics reflect unresolved issues across all connected repositories.",
        "Export includes executive summary plus CSV/API slices for downstream tooling.",
      ]
    case "finding_detail":
      return [
        ...reportKindDefinition(kind).includes,
        `${open.length} open finding(s) included with file paths and remediation guidance.`,
      ]
    case "weekly_digest":
      return [
        `${open.length} open findings across the workspace at generation time.`,
        "Merge-gate and scan activity from the past week is summarized in the PDF export.",
        "Ideal for engineering standups and security office hours.",
      ]
    case "compliance_sbom":
      return [
        `${sbom.length} tracked components in the living SBOM inventory.`,
        sbom.some((c) => c.vulnerabilityCount > 0)
          ? "One or more components carry known vulnerability signals — review in Compliance."
          : "No license conflicts flagged on production dependency paths.",
        "Supports regulatory reporting and supply chain visibility requests.",
      ]
    default:
      return ["Generated from current workspace data."]
  }
}

export function buildSecurityReport(input: BuildReportInput): SecurityReport {
  const openCount = input.openFindings.length
  const critical = criticalCount(input.openFindings)
  const def = reportKindDefinition(input.kind)

  const summary =
    input.kind === "compliance_sbom"
      ? `${input.sbomComponents.length} tracked components · ${openCount} open security findings.`
      : input.kind === "weekly_digest"
        ? `${openCount} open findings · ${input.repositoriesIncluded} repositories in scope.`
        : `${input.workspaceName}: ${openCount} open findings (${critical} critical) across ${input.repositoriesIncluded} repos.`

  return {
    id: `rpt_${Date.now()}`,
    kind: input.kind,
    title: titleForKind(input.kind, input.workspaceName),
    summary,
    createdAt: new Date().toISOString(),
    formats: input.formats.length ? input.formats : [...def.defaultFormats],
    openFindings: openCount,
    criticalCount: critical,
    repositoriesIncluded: input.repositoriesIncluded,
    narrative: narrativeForKind(input.kind, input.openFindings, input.sbomComponents),
  }
}