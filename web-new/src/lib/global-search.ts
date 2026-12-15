import type {
  Finding,
  Repository,
  ScanReport,
  SecurityReport,
} from "@/mocks/types"

export type SearchResultKind =
  | "finding"
  | "repository"
  | "scan"
  | "report"
  | "page"

export type SearchResult = {
  id: string
  kind: SearchResultKind
  label: string
  description: string
  href: string
  /** Lower = higher in list when scores tie */
  rank?: number
}

export type SearchCatalog = {
  findings: Finding[]
  repositories: Repository[]
  scans: ScanReport[]
  reports: SecurityReport[]
  getRepositoryById: (id: string) => Repository | undefined
}

const PAGE_HITS: SearchResult[] = [
  {
    id: "page-findings",
    kind: "page",
    label: "Findings",
    description: "Browse all security issues",
    href: "/findings",
  },
  {
    id: "page-repos",
    kind: "page",
    label: "Repositories",
    description: "Connected Git repositories",
    href: "/repositories",
  },
  {
    id: "page-scans",
    kind: "page",
    label: "Scans",
    description: "Branch and on-demand scans",
    href: "/scans",
  },
  {
    id: "page-reports",
    kind: "page",
    label: "Reports",
    description: "Executive and compliance exports",
    href: "/reports",
  },
]

function includes(haystack: string, needle: string) {
  return haystack.toLowerCase().includes(needle)
}

function scoreText(fields: string[], q: string) {
  let score = 0
  for (const field of fields) {
    const lower = field.toLowerCase()
    if (lower === q) score += 100
    else if (lower.startsWith(q)) score += 60
    else if (includes(field, q)) score += 30
  }
  return score
}

export function defaultSearchSuggestions(catalog: SearchCatalog): SearchResult[] {
  const priorityFindings = [...catalog.findings]
    .filter((f) => f.status === "open")
    .sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 }
      return order[a.severity] - order[b.severity]
    })
    .slice(0, 4)
    .map((f) => ({
      id: f.id,
      kind: "finding" as const,
      label: f.title,
      description: `${f.id} · ${f.severity}`,
      href: `/findings/${f.id}`,
    }))

  return [...PAGE_HITS.slice(0, 3), ...priorityFindings]
}

export function searchWorkspace(
  query: string,
  catalog: SearchCatalog,
  limit = 10
): SearchResult[] {
  const q = query.trim().toLowerCase()
  if (!q) return defaultSearchSuggestions(catalog).slice(0, limit)

  const results: SearchResult[] = []

  for (const finding of catalog.findings) {
    const repo = catalog.getRepositoryById(finding.repositoryId)
    const score = scoreText(
      [finding.id, finding.title, finding.file, repo?.fullName ?? ""],
      q
    )
    if (score <= 0) continue
    results.push({
      id: finding.id,
      kind: "finding",
      label: finding.title,
      description: `${finding.id} · ${repo?.fullName ?? finding.repositoryId}`,
      href: `/findings/${finding.id}`,
      rank: 1000 - score,
    })
  }

  for (const repo of catalog.repositories) {
    const score = scoreText([repo.fullName, repo.id, repo.defaultBranch], q)
    if (score <= 0) continue
    results.push({
      id: repo.id,
      kind: "repository",
      label: repo.fullName,
      description: `${repo.openFindings} open findings`,
      href: `/repositories/${repo.id}`,
      rank: 900 - score,
    })
  }

  for (const scan of catalog.scans) {
    const score = scoreText([scan.id, scan.repositoryLabel, scan.repositoryId], q)
    if (score <= 0) continue
    results.push({
      id: scan.id,
      kind: "scan",
      label: scan.repositoryLabel,
      description: `Scan ${scan.id} · score ${scan.securityScore}`,
      href: `/scans/${scan.id}`,
      rank: 800 - score,
    })
  }

  for (const report of catalog.reports) {
    const score = scoreText([report.id, report.title, report.summary], q)
    if (score <= 0) continue
    results.push({
      id: report.id,
      kind: "report",
      label: report.title,
      description: report.id,
      href: `/reports/${report.id}`,
      rank: 700 - score,
    })
  }

  for (const page of PAGE_HITS) {
    const score = scoreText([page.label, page.description], q)
    if (score <= 0) continue
    results.push({ ...page, rank: 500 - score })
  }

  return results
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
    .slice(0, limit)
}

export const searchKindLabels: Record<SearchResultKind, string> = {
  finding: "Finding",
  repository: "Repository",
  scan: "Scan",
  report: "Report",
  page: "Page",
}