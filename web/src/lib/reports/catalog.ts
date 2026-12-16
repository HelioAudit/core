import type { ReportFormat, ReportKind } from "@/mocks/types"

export const FINDING_DETAIL_INCLUDES = [
  "Description & AI analysis",
  "Business impact",
  "Technical details",
  "Affected files & line numbers",
  "Recommended fix",
  "Direct repository navigation",
] as const

export const REPORT_EXPORT_FORMATS: ReportFormat[] = ["pdf", "csv", "api"]

export type ReportKindDefinition = {
  kind: ReportKind
  label: string
  description: string
  defaultFormats: ReportFormat[]
  includes: readonly string[]
}

export const REPORT_KINDS: ReportKindDefinition[] = [
  {
    kind: "executive",
    label: "Executive summary",
    description:
      "Organization risk for engineering leaders and security — score, severity metrics, and narrative.",
    defaultFormats: ["pdf", "csv"],
    includes: [
      "Workspace security score trend",
      "Open findings by severity",
      "Critical & high-risk highlights",
      "Repository coverage",
    ],
  },
  {
    kind: "finding_detail",
    label: "Finding detail",
    description:
      "Audit-ready exports with full context per finding for remediation and compliance review.",
    defaultFormats: ["pdf", "csv"],
    includes: FINDING_DETAIL_INCLUDES,
  },
  {
    kind: "weekly_digest",
    label: "Weekly security digest",
    description:
      "Rolling summary of scans, merge gates, and new issues across connected repositories.",
    defaultFormats: ["pdf"],
    includes: [
      "New and resolved findings",
      "PR and merge-gate status",
      "Scan completion summary",
    ],
  },
  {
    kind: "compliance_sbom",
    label: "SBOM & compliance snapshot",
    description:
      "License inventory, dependency tracking, and regulatory reporting signals from live SBOM data.",
    defaultFormats: ["pdf", "csv", "api"],
    includes: [
      "Component inventory",
      "License & copyright signals",
      "Supply chain visibility",
      "Regulatory reporting appendix",
    ],
  },
]

export function reportKindDefinition(kind: ReportKind) {
  return REPORT_KINDS.find((item) => item.kind === kind) ?? REPORT_KINDS[0]
}

export function reportKindLabel(kind?: ReportKind) {
  if (!kind) return "Security report"
  return reportKindDefinition(kind).label
}