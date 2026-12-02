import type { SecurityReport } from "@/mocks/types"

export const reports: SecurityReport[] = [
  {
    id: "rpt_q4_exec",
    kind: "executive",
    title: "Q4 engineering risk executive summary",
    summary:
      "Organization security score averaged 74 with one critical finding in payments-api.",
    createdAt: "2026-11-28T09:00:00.000Z",
    formats: ["pdf", "csv"],
    openFindings: 41,
    criticalCount: 1,
    repositoriesIncluded: 5,
    narrative: [
      "Critical SQL injection risk remains open in tenant auth middleware.",
      "Secrets exposure in infra-templates was detected in sample env files.",
      "Dependency hygiene improved on web-app after lodash advisory review.",
    ],
  },
  {
    id: "rpt_weekly",
    kind: "weekly_digest",
    title: "Weekly security digest",
    summary: "Six open findings across five repositories; two PRs awaiting review.",
    createdAt: "2026-12-01T07:00:00.000Z",
    formats: ["pdf"],
    openFindings: 6,
    criticalCount: 1,
    repositoriesIncluded: 5,
    narrative: [
      "Merge gate blocked payments-api #918 pending critical remediation.",
      "Whole-branch scans completed on payments-api and web-app.",
    ],
  },
  {
    id: "rpt_compliance",
    kind: "compliance_sbom",
    title: "SBOM & license compliance snapshot",
    summary: "412 tracked components · 1 license conflict flagged on lodash chain.",
    createdAt: "2026-11-25T14:30:00.000Z",
    formats: ["pdf", "csv", "api"],
    openFindings: 0,
    criticalCount: 0,
    repositoriesIncluded: 5,
    narrative: [
      "No GPL conflicts in production paths.",
      "BUSL-1.1 present in Terraform provider pin — legal review suggested.",
    ],
  },
]