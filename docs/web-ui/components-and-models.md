# Reusable Components, Modals & Domain Models

Everything below is **UI + typed fixtures**. Models should stay close to future Nest/API shapes (see `core/api` quick-scan types and landing product language).

## Design rule

| Layer | Source |
|-------|--------|
| Primitives | **shadcn/ui** only (`components/ui/*`) |
| Icons | **lucide-react** |
| Domain composites | Thin wrappers around primitives (`components/domain/*`) |
| Page sections | `features/<area>/*` composing domain + ui |

Do not duplicate Button/Dialog/Select/Table styling outside `ui/`.

---

## Reusable layout components

| Component | Built from | Role |
|-----------|------------|------|
| `AppShell` | Sidebar + ScrollArea | Authenticated frame |
| `PageHeader` | Breadcrumb + title + actions slot | Consistent page tops |
| `SectionCard` | Card | Dashboard / settings sections |
| `EmptyState` | Card + lucide icon + CTA | No data |
| `LoadingBlock` | Skeleton | Route/section loading |
| `ErrorState` | Alert | Fixture/load failure |
| `FilterBar` | Input + Select + Badge | Tables |
| `StatCard` | Card + typography | Dashboard metrics |
| `WorkspaceSwitcher` | DropdownMenu | Org/workspace mock switch |

---

## Domain components (reuse across pages)

| Component | Notes |
|-----------|-------|
| `SeverityBadge` | Maps `critical\|high\|medium\|low` → token colors |
| `StatusBadge` | Finding/PR/scan status chips |
| `ConfidenceBadge` | high/medium/low |
| `SecurityScore` | Numeric score + optional Recharts radial |
| `FindingTypeIcon` | Lucide map by `FindingType` |
| `FindingsTable` | TanStack table: severity, title, repo, file, status |
| `FindingRowActions` | Dropdown: open, snooze, resolve (UI) |
| `RepoCard` / `RepoTable` | List presentations |
| `ScannerStatusList` | Scan phase chips (generic labels, not vendor names in UI copy) |
| `AiExplanationPanel` | Markdown recommendation block |
| `CodeSnippet` | File:line + highlighter |
| `PullRequestStatus` | review state pill |
| `SbomPackageTable` | License / version / vuln count |
| `IntegrationCard` | Provider logo + connect CTA |
| `MemberRow` | Avatar + role Select |
| `PlanCard` | Billing tier display |

---

## Modals, sheets & dialogs

Prefer **shadcn Dialog / AlertDialog / Sheet** — no custom modal system.

| ID | Type | Trigger | Contents |
|----|------|---------|----------|
| `invite-member` | Dialog | Team page | Email + role Select + Invite |
| `connect-integration` | Dialog | Integrations | Provider-specific fields (token UI fake) |
| `create-workspace` | Dialog | Switcher / onboarding | Name + slug |
| `finding-quick-view` | Sheet | Findings table row | Summary + CTA “Open full” |
| `confirm-destructive` | AlertDialog | Delete/disconnect | Confirm copy |
| `assign-finding` | Dialog | Finding detail | Member Select |
| `export-report` | Dialog | Reports | Format checkboxes (PDF/CSV UI) |
| `upgrade-plan` | Dialog | Locked features | Plan comparison snippet |
| `scan-repo` | Dialog | Scans / repo | GitHub URL input (mock submit → navigate to fake report) |
| `notification-center` | Popover/Sheet | Top bar bell | Mock notification list |
| `command-palette` | Command (cmdk) | ⌘K | Navigate pages, jump to repos/findings |

---

## Domain models (fixtures)

Type these in `src/mocks/types.ts` (names illustrative). Align with product language: Organization, Workspace, Repository, Pull Request, Review, Issue/Finding, Policy.

### Identity & tenancy

```ts
type Role = "owner" | "admin" | "member" | "viewer";

interface Organization {
  id: string;
  name: string;
  slug: string;
}

interface Workspace {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

interface Membership {
  userId: string;
  workspaceId: string;
  role: Role;
}
```

### Source control

```ts
type GitProvider = "github" | "gitlab" | "bitbucket" | "azure_devops";

interface Repository {
  id: string;
  workspaceId: string;
  provider: GitProvider;
  fullName: string; // owner/repo
  defaultBranch: string;
  language?: string;
  securityScore: number; // 0–100
  openFindings: number;
  lastScannedAt: string; // ISO
}
```

### Findings & scans

Reuse concepts from `core/api` quick-scan types where possible:

```ts
type Severity = "critical" | "high" | "medium" | "low";
type Confidence = "high" | "medium" | "low";
type FindingStatus = "open" | "resolved" | "ignored" | "snoozed";

type FindingType =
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
  | /* extend as fixtures need */;

interface Finding {
  id: string;
  repositoryId: string;
  type: FindingType;
  severity: Severity;
  confidence: Confidence;
  status: FindingStatus;
  title: string;
  file: string;
  line: number;
  description: string;
  recommendation: string;
  createdAt: string;
}

interface ScannerReport {
  name: string; // internal key; display via map → "Secrets scan", etc.
  status: "ran" | "skipped" | "failed";
  durationMs: number;
  findingsCount: number;
  message: string;
}

interface ScanReport {
  id: string;
  repositoryId: string;
  status: "completed" | "failed" | "private_repo" | "not_found";
  filesScanned: number;
  dependenciesScanned: number;
  scanDurationSeconds: number;
  scanners: ScannerReport[];
  findingsSummary: Record<Severity, number>;
  totalFindings: number;
  findingIds: string[]; // join to Finding fixtures
  createdAt: string;
}
```

### Reviews & PRs

```ts
type ReviewState = "pending" | "in_progress" | "completed" | "failed";

interface PullRequest {
  id: string;
  repositoryId: string;
  number: number;
  title: string;
  author: string;
  branch: string;
  state: "open" | "merged" | "closed";
  reviewState: ReviewState;
  findingCount: number;
  updatedAt: string;
}

interface ReviewComment {
  id: string;
  pullRequestId: string;
  file?: string;
  line?: number;
  body: string; // AI or human mock
  createdAt: string;
}
```

### Compliance

```ts
interface SbomComponent {
  id: string;
  repositoryId: string;
  name: string;
  version: string;
  license: string;
  ecosystem: string; // npm, pypi, go, …
  vulnerabilityCount: number;
}
```

### Integrations, policies, billing (UI)

```ts
interface Integration {
  id: string;
  provider: GitProvider | "github_actions" | "jenkins" | "vscode" | "cursor";
  status: "connected" | "disconnected" | "error";
  connectedAt?: string;
}

interface Policy {
  id: string;
  key: string;
  name: string;
  description: string;
  enabled: boolean;
}

type PlanId = "pro" | "pro_plus" | "custom";

interface BillingPlan {
  id: PlanId;
  name: string;
  priceLabel: string;
  features: string[];
  current?: boolean;
}
```

### Session (mock)

```ts
interface MockSession {
  user: User;
  organization: Organization;
  workspace: Workspace;
  plan: PlanId;
}
```

---

## Fixture files (planned)

```text
src/mocks/
  session.ts
  organizations.ts
  repositories.ts
  findings.ts
  scans.ts
  pullRequests.ts
  sbom.ts
  integrations.ts
  policies.ts
  billing.ts
  notifications.ts
  index.ts          # aggregate + selectors (getFindingById, …)
```

Selectors keep pages free of raw array plumbing and make a future API swap easier (`getFindingById` → `api.findings.get`).

---

## Forms (reuse)

All forms: **react-hook-form + zod + shadcn Form**.

| Form | Fields (UI) |
|------|-------------|
| Login | email, password |
| Signup | name, email, password |
| Invite member | email, role |
| Scan repo | githubUrl |
| Profile | name, email |
| Workspace settings | name, slug |
| Connect GitHub | org/token fields (fake) |

---

## Accessibility & empty states

- Every table/page defines **EmptyState** + **Skeleton** variants  
- Icon-only controls require `aria-label`  
- Severity must not rely on color alone (label text always present)  

Use agent skills in [agent-skills.md](./agent-skills.md) for a11y review when implementing.
