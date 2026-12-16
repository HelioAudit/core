import type { StoredAuthState } from "@/lib/auth-storage"
import { activity } from "@/mocks/activity"
import { billingPlans } from "@/mocks/billing"
import { findings as baseFindings } from "@/mocks/findings"
import { integrations as baseIntegrations } from "@/mocks/integrations"
import { policies } from "@/mocks/policies"
import { pullRequests } from "@/mocks/pull-requests"
import { reviewComments } from "@/mocks/review-comments/index"
import { reports as baseReports } from "@/mocks/reports"
import { repositories as baseRepositories } from "@/mocks/repositories"
import { getPatches } from "@/mocks/runtime-patches"
import { scans as baseScans } from "@/mocks/scans"
import { aiPlans as baseAiPlans } from "@/mocks/ai-plans"
import { enrichPlan } from "@/lib/planning/build-plan"
import {
  dastDomains,
  dastFindings,
  pentestEngagements as basePentestEngagements,
} from "@/mocks/pentest"
import { sbomComponents } from "@/mocks/sbom"
import { session as defaultSession } from "@/mocks/session"
import { members as baseMembers } from "@/mocks/team"
import { buildSecurityReport } from "@/lib/reports/build-report"
import { normalizeRepositoryFullName } from "@/lib/scanner/utils"
import type {
  Integration,
  IntegrationProvider,
  MockSession,
  ReportFormat,
  ReportKind,
  SecurityReport,
  Severity,
} from "@/mocks/types"

function applyFindingPatches() {
  const { findingStatuses } = getPatches()
  return baseFindings.map((finding) => ({
    ...finding,
    status: findingStatuses[finding.id] ?? finding.status,
  }))
}

function applyRepositories() {
  return [...baseRepositories, ...getPatches().extraRepos].map((repo) => ({
    ...repo,
    fullName: normalizeRepositoryFullName(repo.fullName),
  }))
}

function applyScans() {
  const repos = applyRepositories()
  return [...baseScans, ...getPatches().extraScans].map((scan) => {
    if (repos.some((repo) => repo.id === scan.repositoryId)) {
      return scan
    }
    const label = scan.repositoryLabel.trim().toLowerCase()
    const match = repos.find(
      (repo) => repo.fullName.trim().toLowerCase() === label
    )
    if (match) {
      return { ...scan, repositoryId: match.id }
    }
    return scan
  })
}

function applyReports() {
  return [...baseReports, ...getPatches().extraReports]
}

function applyIntegrations(): Integration[] {
  const { integrationStatuses, integrationConnectedAt } = getPatches()
  return baseIntegrations.map((item) => {
    const status = integrationStatuses[item.slug] ?? item.status
    const connectedAt =
      integrationConnectedAt[item.slug] ?? item.connectedAt
    return {
      ...item,
      status,
      connectedAt: status === "connected" ? connectedAt : undefined,
    }
  })
}

export function getSessionForAuth(auth: StoredAuthState): MockSession {
  const patches = getPatches()
  return {
    user: {
      id: auth.user.id,
      name: patches.profile?.name ?? auth.user.name,
      email: patches.profile?.email ?? auth.user.email,
    },
    organization: auth.organization,
    workspace: {
      ...auth.workspace,
      name: patches.workspace?.name ?? auth.workspace.name,
      slug: patches.workspace?.slug ?? auth.workspace.slug,
    },
    plan: defaultSession.plan,
  }
}

export function getSession() {
  return defaultSession
}

export function getRepositories() {
  return applyRepositories()
}

export function getRepositoryById(id: string) {
  return applyRepositories().find((repo) => repo.id === id)
}

export function getFindings() {
  return applyFindingPatches()
}

export function getFindingById(id: string) {
  return applyFindingPatches().find((finding) => finding.id === id)
}

export function getFindingsForRepository(repositoryId: string) {
  return applyFindingPatches().filter(
    (finding) => finding.repositoryId === repositoryId
  )
}

export function getOpenFindings() {
  return applyFindingPatches().filter((finding) => finding.status === "open")
}

export function getRecentFindings(limit = 5) {
  return [...applyFindingPatches()]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
}

export function getFindingsSummary(): Record<Severity, number> {
  return getOpenFindings().reduce(
    (summary, finding) => {
      summary[finding.severity] += 1
      return summary
    },
    { critical: 0, high: 0, medium: 0, low: 0 } satisfies Record<Severity, number>
  )
}

export function getWorkspaceSecurityScore() {
  const repos = applyRepositories()
  if (repos.length === 0) {
    return 0
  }

  const total = repos.reduce((sum, repo) => sum + repo.securityScore, 0)
  return Math.round(total / repos.length)
}

export function getActivity() {
  return activity
}

export function getPullRequests() {
  return pullRequests
}

export function getPullRequestById(id: string) {
  return pullRequests.find((pr) => pr.id === id)
}

export function getPullRequestsForRepository(repositoryId: string) {
  return pullRequests.filter((pr) => pr.repositoryId === repositoryId)
}

export type RepoBranchOption = {
  name: string
  kind: "default" | "pull_request" | "release"
}

export function getBranchesForRepository(repositoryId: string): RepoBranchOption[] {
  const repo = getRepositoryById(repositoryId)
  if (!repo) return [{ name: "main", kind: "default" }]

  const byName = new Map<string, RepoBranchOption["kind"]>()
  byName.set(repo.defaultBranch, "default")

  for (const pr of getPullRequestsForRepository(repositoryId)) {
    if (!byName.has(pr.branch)) {
      byName.set(pr.branch, "pull_request")
    }
  }

  const extras: Array<[string, RepoBranchOption["kind"]]> = [
    ["release", "release"],
  ]
  if (repo.defaultBranch === "main" && !byName.has("develop")) {
    extras.unshift(["develop", "release"])
  }
  for (const [name, kind] of extras) {
    if (!byName.has(name)) byName.set(name, kind)
  }

  return [...byName.entries()]
    .map(([name, kind]) => ({ name, kind }))
    .sort((a, b) => {
      if (a.kind === "default") return -1
      if (b.kind === "default") return 1
      return a.name.localeCompare(b.name)
    })
}

export function getReviewCommentsForPullRequest(pullRequestId: string) {
  return reviewComments
    .filter((comment) => comment.pullRequestId === pullRequestId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export function getScans() {
  return [...applyScans()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getScanById(id: string) {
  return applyScans().find((scan) => scan.id === id)
}

export function getScansForRepository(repositoryId: string) {
  const repo = getRepositoryById(repositoryId)
  return applyScans()
    .filter((scan) => {
      if (scan.repositoryId === repositoryId) return true
      if (!repo) return false
      const label = scan.repositoryLabel.trim().toLowerCase()
      const full = repo.fullName.trim().toLowerCase()
      return label === full || label.endsWith(`/${full.split("/").pop()}`)
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getSbomComponents() {
  return sbomComponents
}

export function getSbomForRepository(repositoryId: string) {
  return sbomComponents.filter((component) => component.repositoryId === repositoryId)
}

export function getSbomComponentCount(repositoryId: string) {
  return getSbomForRepository(repositoryId).length
}

export function getIntegrations() {
  return applyIntegrations()
}

export function getIntegrationBySlug(slug: IntegrationProvider) {
  return applyIntegrations().find((item) => item.slug === slug)
}

export function getPolicies() {
  return policies
}

export function getBillingPlans() {
  return billingPlans
}

export function getCurrentPlan() {
  return billingPlans.find((plan) => plan.current) ?? billingPlans[1]
}

export function getTeamMembers() {
  return [...baseMembers, ...getPatches().extraMembers]
}

export function getReports() {
  return [...applyReports()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getReportById(id: string) {
  return applyReports().find((report) => report.id === id)
}

export function createGeneratedReport(
  kind: ReportKind,
  formats: ReportFormat[],
  workspaceName: string
): SecurityReport {
  return buildSecurityReport({
    kind,
    formats,
    workspaceName,
    openFindings: getOpenFindings(),
    repositoriesIncluded: applyRepositories().length,
    sbomComponents: getSbomComponents(),
  })
}

export {
  aiPlanRoadmapSteps,
  aiPlanningTaskTags,
} from "./ai-plans"
export type { AiPlan, AiPlanStatus } from "./ai-plans"
export { buildPlanFromInitiative, enrichPlan } from "@/lib/planning/build-plan"
export {
  attackChainPreview,
  cloudThreatSignals,
  dastDomains,
  dastFindings,
  pentestCredits,
} from "./pentest"
export type {
  CloudThreatSignal,
  DastDomain,
  DastFinding,
  PentestEngagement,
} from "./pentest"
export { getDefaultPentestReport, getPentestReport } from "./pentest-reports"
export type {
  PentestAgentLog,
  PentestChainNode,
  PentestEngagementReport,
  PentestFinding,
} from "./pentest-reports"

export function getAiPlans() {
  const extra = getPatches().extraAiPlans
  return [...extra, ...baseAiPlans].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  )
}

export function getAiPlanById(id: string) {
  const plan = getAiPlans().find((p) => p.id === id)
  if (!plan) return undefined
  return enrichPlan(plan)
}

export function getPentestEngagements() {
  return [...getPatches().extraPentestEngagements, ...basePentestEngagements]
}

export function getPentestEngagementById(id: string) {
  return getPentestEngagements().find((eng) => eng.id === id)
}

export function getDastDomainById(id: string) {
  return dastDomains.find((d) => d.id === id)
}

export function getDastFindingsForDomain(domainId: string) {
  return dastFindings.filter((f) => f.domainId === domainId)
}

export function getDastFindingById(findingId: string) {
  return dastFindings.find((f) => f.id === findingId)
}