export type Role = "owner" | "admin" | "member" | "viewer"

export type Severity = "critical" | "high" | "medium" | "low"

export type Confidence = "high" | "medium" | "low"

export type FindingStatus = "open" | "resolved" | "ignored" | "snoozed"

export type FindingType =
  | "hardcoded_secret"
  | "vulnerable_dependency"
  | "command_injection"
  | "sql_injection"
  | "xss"
  | "ssrf"
  | "path_traversal"
  | "security_misconfiguration"
  | "sensitive_data_exposure"
  | "authentication_issue"
  | "authorization_issue"

export type GitProvider = "github" | "gitlab" | "bitbucket" | "azure_devops"

export type PlanId = "pro" | "pro_plus" | "custom"

export type ActivityKind = "scan" | "finding" | "review" | "policy"

export interface Organization {
  id: string
  name: string
  slug: string
}

export interface Workspace {
  id: string
  organizationId: string
  name: string
  slug: string
}

export interface User {
  id: string
  name: string
  email: string
  avatarUrl?: string
}

export interface Repository {
  id: string
  workspaceId: string
  provider: GitProvider
  fullName: string
  defaultBranch: string
  language?: string
  securityScore: number
  openFindings: number
  lastScannedAt: string
}

export interface Finding {
  id: string
  repositoryId: string
  type: FindingType
  severity: Severity
  confidence: Confidence
  status: FindingStatus
  title: string
  file: string
  line: number
  description: string
  recommendation: string
  createdAt: string
}

export interface ActivityItem {
  id: string
  kind: ActivityKind
  title: string
  detail: string
  at: string
}

export interface MockSession {
  user: User
  organization: Organization
  workspace: Workspace
  plan: PlanId
}

export type ReviewState = "pending" | "in_progress" | "completed" | "failed"

export interface PullRequest {
  id: string
  repositoryId: string
  number: number
  title: string
  author: string
  branch: string
  state: "open" | "merged" | "closed"
  reviewState: ReviewState
  findingCount: number
  updatedAt: string
  summary: string
}

export interface ReviewComment {
  id: string
  pullRequestId: string
  file?: string
  line?: number
  body: string
  createdAt: string
  /** Offending or surrounding code from the diff */
  codeSnippet?: string
  /** Copy-paste prompt for AI-assisted remediation */
  fixPrompt?: string
  severity?: Severity
}

export type ScanStatus =
  | "completed"
  | "failed"
  | "private_repo"
  | "not_found"
  | "running"

export interface LiveScanFinding {
  id: string
  type: string
  severity: Severity
  title: string
  file: string
  line: number
  description: string
  recommendation: string
  confidence: string
}

export interface ScannerRunReport {
  name: string
  status: string
  durationMs: number
  findingsCount: number
  message: string
}

export type ScanSource = "fixture" | "live"

export interface ScanReport {
  id: string
  repositoryId: string
  repositoryLabel: string
  /** Branch scanned (whole-branch / Quick Test context). */
  branch?: string
  status: ScanStatus
  filesScanned: number
  dependenciesScanned: number
  scanDurationSeconds: number
  securityScore: number
  totalFindings: number
  createdAt: string
  source?: ScanSource
  repoUrl?: string
  scanners?: ScannerRunReport[]
  findingsSummary?: Record<Severity, number>
  liveFindings?: LiveScanFinding[]
}

export interface SbomComponent {
  id: string
  repositoryId: string
  name: string
  version: string
  license: string
  ecosystem: string
  vulnerabilityCount: number
}

export type IntegrationProvider =
  | GitProvider
  | "github_actions"
  | "jenkins"
  | "slack"
  | "jira"
  | "teams"

export type IntegrationStatus = "connected" | "disconnected" | "error"

export interface Integration {
  id: string
  slug: IntegrationProvider
  name: string
  category: "git" | "ci" | "collaboration"
  status: IntegrationStatus
  description: string
  connectedAt?: string
}

export interface Policy {
  id: string
  key: string
  name: string
  description: string
  enabled: boolean
}

export interface BillingPlan {
  id: PlanId
  name: string
  priceLabel: string
  features: string[]
  current?: boolean
}

export interface Membership {
  id: string
  userId: string
  workspaceId: string
  role: Role
  name: string
  email: string
}

export type ReportFormat = "pdf" | "csv" | "api"

/** Aligns with landing “Security Reports” report types. */
export type ReportKind =
  | "executive"
  | "finding_detail"
  | "weekly_digest"
  | "compliance_sbom"

export interface SecurityReport {
  id: string
  /** Omitted on reports created before kind was added (defaults in UI). */
  kind?: ReportKind
  title: string
  summary: string
  createdAt: string
  formats: ReportFormat[]
  openFindings: number
  criticalCount: number
  repositoriesIncluded: number
  narrative: string[]
}
