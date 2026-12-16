import type {
  AiPlan,
  AiPlanPrBatch,
  AiPlanRiskGate,
  AiPlanRoadmapPhase,
  AiPlanTask,
  AiPlanningTaskTag,
} from "@/mocks/ai-plans"
import { aiPlanningTaskTags } from "@/mocks/ai-plans"

export type BuildPlanInput = {
  repositoryId: string
  repositoryLabel: string
  initiativeType: AiPlanningTaskTag
  title?: string
  brief: string
}

type TemplateBundle = {
  defaultTitle: (repo: string) => string
  summary: (brief: string, repo: string) => string
  objectives: (brief: string) => string[]
  assumptions: string[]
  stackDetected: string[]
  roadmap: AiPlanRoadmapPhase[]
  tasks: Omit<AiPlanTask, "id">[]
  prBatches: AiPlanPrBatch[]
  riskGates: AiPlanRiskGate[]
  risks: { title: string; impact: string; mitigation: string }[]
  successCriteria: string[]
}

const OWNERS = ["Platform", "Backend", "Security", "SRE", "Product eng"] as const

function tasksWithIds(tasks: Omit<AiPlanTask, "id">[], prefix: string): AiPlanTask[] {
  return tasks.map((task, i) => ({
    ...task,
    id: `${prefix}_t${i + 1}`,
  }))
}

const templates: Record<AiPlanningTaskTag, TemplateBundle> = {
  "Framework migrations": {
    defaultTitle: (repo) => `Framework upgrade plan — ${repo}`,
    summary: (brief, repo) =>
      `Sequenced upgrade for ${repo} with compatibility inventory, batched dependency bumps, and security regression gates. Scope: ${brief}`,
    objectives: (brief) => [
      "Upgrade framework and peer dependencies without blocking mainline releases",
      "Document breaking changes and consumer impact before each merge batch",
      brief,
    ],
    assumptions: [
      "CI runs unit, integration, and contract tests on every PR batch",
      "Feature flags available for risky runtime behavior changes",
      "Staging mirrors production traffic patterns for soak tests",
    ],
    stackDetected: ["TypeScript", "NestJS", "Prisma", "PostgreSQL", "Jest"],
    roadmap: [
      {
        id: "fm_1",
        phase: "discovery",
        title: "Inventory & compatibility matrix",
        detail: "Lock current versions, list transitive deps, and map breaking-change notes from release docs",
        meta: "Week 1 · 3 owners",
        durationWeeks: "1",
      },
      {
        id: "fm_2",
        phase: "design",
        title: "Define upgrade streams",
        detail: "Split core runtime, adapters, and test tooling into parallel workstreams with merge order",
        meta: "Week 1–2 · 4 streams",
        durationWeeks: "1",
      },
      {
        id: "fm_3",
        phase: "build",
        title: "Batch 1 — tooling & test harness",
        detail: "Bump lint, build, and test runners; keep application code unchanged",
        meta: "PR batch #1 · low risk",
        durationWeeks: "1",
      },
      {
        id: "fm_4",
        phase: "build",
        title: "Batch 2 — framework core",
        detail: "Apply framework majors; fix compile-time and decorator/guard API deltas",
        meta: "PR batch #2 · gated",
        durationWeeks: "2",
      },
      {
        id: "fm_5",
        phase: "validate",
        title: "Contract & security regression",
        detail: "Re-run OpenAPI diff, authz matrix, and dependency SCA on upgraded tree",
        meta: "2 risk gates",
        durationWeeks: "1",
      },
      {
        id: "fm_6",
        phase: "ship",
        title: "Production rollout",
        detail: "Canary deploy, error-budget watch, rollback playbook verified",
        meta: "SRE sign-off",
        durationWeeks: "1",
      },
    ],
    tasks: [
      { title: "Export SBOM and lockfile diff", owner: OWNERS[0], status: "todo" },
      { title: "Read framework migration guide & changelog deltas", owner: OWNERS[1], status: "todo" },
      { title: "Identify deprecated middleware and lifecycle hooks", owner: OWNERS[1], status: "todo" },
      { title: "Spike upgrade branch on isolated environment", owner: OWNERS[0], status: "todo" },
      { title: "Update shared internal packages first", owner: OWNERS[1], status: "todo" },
      { title: "Fix breaking DI / module registration changes", owner: OWNERS[1], status: "todo" },
      { title: "Align test doubles and e2e fixtures", owner: OWNERS[2], status: "todo" },
      { title: "Run load test on staging post-upgrade", owner: OWNERS[4], status: "todo" },
      { title: "Update runbooks and on-call dashboards", owner: OWNERS[3], status: "todo" },
      { title: "Communicate deprecation timeline to API consumers", owner: OWNERS[4], status: "todo" },
    ],
    prBatches: [
      { batch: 1, label: "Toolchain", scope: "eslint, jest, tsconfig, CI images", mergeGate: "Unit tests green" },
      { batch: 2, label: "Framework core", scope: "nestjs core, platform-express, guards", mergeGate: "Integration + OpenAPI diff" },
      { batch: 3, label: "Adapters", scope: "ORM, message brokers, observability SDKs", mergeGate: "SCA + staging soak 24h" },
    ],
    riskGates: [
      { id: "rg_fm_1", name: "Contract stability", criterion: "No unintended OpenAPI breaking changes", owner: "Backend" },
      { id: "rg_fm_2", name: "Security posture", criterion: "Zero new critical/high findings vs baseline", owner: "Security" },
    ],
    risks: [
      {
        title: "Hidden transitive breaks",
        impact: "Runtime failures after deploy",
        mitigation: "Pin minors during batch 2; expand integration suite",
      },
      {
        title: "Long-lived feature branch",
        impact: "Merge conflicts and drift",
        mitigation: "Weekly rebase; ship batch 1 within 5 days",
      },
    ],
    successCriteria: [
      "All services on target framework version in production",
      "P95 latency within 5% of pre-migration baseline",
      "No Sev-1 incidents attributable to upgrade within 14 days",
    ],
  },

  "API redesigns": {
    defaultTitle: (repo) => `API v-next design — ${repo}`,
    summary: (brief, repo) =>
      `Versioned API rollout for ${repo} with tenant-safe authz, consumer migration windows, and contract tests. ${brief}`,
    objectives: (brief) => [
      "Introduce clear versioning and sunset path for legacy routes",
      "Preserve backward compatibility for existing integrators during transition",
      brief,
    ],
    assumptions: [
      "OpenAPI spec is source of truth for public surface",
      "Mobile and partner clients can adopt v2 within 90 days",
    ],
    stackDetected: ["OpenAPI 3.1", "REST", "OAuth2", "PostgreSQL"],
    roadmap: [
      {
        id: "api_1",
        phase: "discovery",
        title: "Surface inventory & consumer map",
        detail: "Catalog endpoints, callers, and error semantics; rank by revenue and risk",
        meta: "Week 1",
        durationWeeks: "1",
      },
      {
        id: "api_2",
        phase: "design",
        title: "Target contract & authz model",
        detail: "Define resource model, pagination, idempotency keys, and tenant scoping rules",
        meta: "Design review",
        durationWeeks: "1",
      },
      {
        id: "api_3",
        phase: "build",
        title: "Implement v2 routes behind flag",
        detail: "Ship parallel handlers; mirror v1 behavior with improved consistency",
        meta: "PR batch #1–#3",
        durationWeeks: "2",
      },
      {
        id: "api_4",
        phase: "validate",
        title: "Contract & fuzz testing",
        detail: "Schemathesis, consumer-driven contract tests, authz matrix replay",
        meta: "Security gate",
        durationWeeks: "1",
      },
      {
        id: "api_5",
        phase: "ship",
        title: "Phased client migration",
        detail: "Document SDK updates; deprecate v1 with telemetry on remaining traffic",
        meta: "90-day window",
        durationWeeks: "2+",
      },
    ],
    tasks: [
      { title: "Diff current OpenAPI against desired v2 schema", owner: OWNERS[1], status: "todo" },
      { title: "List breaking field renames and enum changes", owner: OWNERS[1], status: "todo" },
      { title: "Draft RFC with migration examples", owner: OWNERS[4], status: "todo" },
      { title: "Implement versioning router and sunset headers", owner: OWNERS[1], status: "todo" },
      { title: "Add per-tenant rate limits on new mutations", owner: OWNERS[2], status: "todo" },
      { title: "Publish changelog and SDK stubs", owner: OWNERS[4], status: "todo" },
      { title: "Shadow-traffic compare v1 vs v2 responses", owner: OWNERS[3], status: "todo" },
      { title: "Enable v2 for internal dogfood tenants", owner: OWNERS[1], status: "todo" },
    ],
    prBatches: [
      { batch: 1, label: "Scaffold v2", scope: "routing, models, shared DTOs", mergeGate: "OpenAPI lint" },
      { batch: 2, label: "Core resources", scope: "invoices, payments, refunds", mergeGate: "Contract tests" },
      { batch: 3, label: "Authz hardening", scope: "tenant guards, audit logs", mergeGate: "Security review" },
    ],
    riskGates: [
      { id: "rg_api_1", name: "Consumer contracts", criterion: "All gold consumers pass contract suite", owner: "Backend" },
      { id: "rg_api_2", name: "Authz", criterion: "Cross-tenant negative tests pass", owner: "Security" },
      { id: "rg_api_3", name: "Traffic cutover", criterion: "<5% v1 traffic before sunset", owner: "Product eng" },
    ],
    risks: [
      {
        title: "Partner lag on SDK updates",
        impact: "Extended dual-stack cost",
        mitigation: "Adapter layer on gateway; weekly migration office hours",
      },
    ],
    successCriteria: [
      "v2 handles 100% production traffic",
      "Documented deprecation date for v1 communicated",
      "Error rate stable across cutover week",
    ],
  },

  "Feature implementation": {
    defaultTitle: (repo) => `Feature delivery plan — ${repo}`,
    summary: (brief, repo) =>
      `End-to-end delivery plan for ${repo} covering discovery, incremental releases, observability, and rollout controls. ${brief}`,
    objectives: (brief) => [
      "Ship incrementally with measurable checkpoints",
      "Keep main branch deployable after every merge batch",
      brief,
    ],
    assumptions: ["Product requirements validated with design", "Metrics and feature flags exist in prod"],
    stackDetected: ["TypeScript", "React", "Feature flags", "Datadog"],
    roadmap: [
      {
        id: "feat_1",
        phase: "discovery",
        title: "Requirements & acceptance criteria",
        detail: "Translate user stories into testable AC and non-functional requirements",
        meta: "Week 1",
        durationWeeks: "1",
      },
      {
        id: "feat_2",
        phase: "design",
        title: "Technical design",
        detail: "Data model, API additions, UI states, failure modes",
        meta: "ADR + design review",
        durationWeeks: "1",
      },
      {
        id: "feat_3",
        phase: "build",
        title: "Vertical slices",
        detail: "Deliver thin end-to-end slices behind feature flag",
        meta: "2-week sprints",
        durationWeeks: "2",
      },
      {
        id: "feat_4",
        phase: "validate",
        title: "QA & perf",
        detail: "Exploratory QA, accessibility pass, load on hot paths",
        meta: "QA sign-off",
        durationWeeks: "1",
      },
      {
        id: "feat_5",
        phase: "ship",
        title: "Progressive rollout",
        detail: "1% → 25% → 100% with SLO monitoring",
        meta: "Rollback playbook",
        durationWeeks: "1",
      },
    ],
    tasks: [
      { title: "Write acceptance tests from AC", owner: OWNERS[4], status: "todo" },
      { title: "Create feature flag and kill switch", owner: OWNERS[3], status: "todo" },
      { title: "Implement API and persistence layer", owner: OWNERS[1], status: "todo" },
      { title: "Build UI flows and empty states", owner: OWNERS[4], status: "todo" },
      { title: "Add tracing and business metrics", owner: OWNERS[3], status: "todo" },
      { title: "Run security review on new surface", owner: OWNERS[2], status: "todo" },
      { title: "Dogfood with internal workspace", owner: OWNERS[4], status: "todo" },
    ],
    prBatches: [
      { batch: 1, label: "Foundation", scope: "schema, API skeleton, flag", mergeGate: "CI + unit tests" },
      { batch: 2, label: "User value", scope: "core UX + API completion", mergeGate: "E2E smoke" },
      { batch: 3, label: "Hardening", scope: "perf, a11y, docs", mergeGate: "Product sign-off" },
    ],
    riskGates: [
      { id: "rg_feat_1", name: "Quality", criterion: "E2E suite covers happy + critical edge paths", owner: "Product eng" },
      { id: "rg_feat_2", name: "SLO", criterion: "No SLO burn during canary", owner: "SRE" },
    ],
    risks: [
      {
        title: "Scope creep",
        impact: "Delayed rollout",
        mitigation: "Freeze AC after design sign-off; defer nice-to-haves",
      },
    ],
    successCriteria: [
      "Feature enabled for 100% eligible users",
      "Adoption metric baseline captured",
      "Support runbook published",
    ],
  },

  "Architecture improvements": {
    defaultTitle: (repo) => `Architecture evolution — ${repo}`,
    summary: (brief, repo) =>
      `Structured refactor plan for ${repo} to improve boundaries, reliability, and operability without big-bang rewrite. ${brief}`,
    objectives: (brief) => [
      "Clarify module boundaries and dependency direction",
      "Reduce coupling hotspots identified in codebase analysis",
      brief,
    ],
    assumptions: ["Strangler pattern acceptable for legacy modules", "No full service freeze required"],
    stackDetected: ["Modular monolith", "Event bus", "Postgres", "Redis"],
    roadmap: [
      {
        id: "arch_1",
        phase: "discovery",
        title: "Dependency & hotspot analysis",
        detail: "Static analysis, cycle detection, and ownership map",
        meta: "Week 1",
        durationWeeks: "1",
      },
      {
        id: "arch_2",
        phase: "design",
        title: "Target boundaries",
        detail: "Define contexts, APIs between modules, and data ownership",
        meta: "Architecture review",
        durationWeeks: "1",
      },
      {
        id: "arch_3",
        phase: "build",
        title: "Extract seams",
        detail: "Introduce interfaces and move code behind stable contracts",
        meta: "PR batch #1–#4",
        durationWeeks: "3",
      },
      {
        id: "arch_4",
        phase: "validate",
        title: "Reliability verification",
        detail: "Chaos drills on new boundaries; tracing completeness",
        meta: "SRE gate",
        durationWeeks: "1",
      },
      {
        id: "arch_5",
        phase: "ship",
        title: "Operational handoff",
        detail: "Update diagrams, alerts, and on-call runbooks",
        meta: "Complete",
        durationWeeks: "1",
      },
    ],
    tasks: [
      { title: "Generate dependency graph report", owner: OWNERS[0], status: "todo" },
      { title: "Document current pain points per squad", owner: OWNERS[4], status: "todo" },
      { title: "Propose target context map", owner: OWNERS[0], status: "todo" },
      { title: "Introduce anti-corruption layers at seams", owner: OWNERS[1], status: "todo" },
      { title: "Migrate high-churn module first", owner: OWNERS[1], status: "todo" },
      { title: "Add architectural fitness functions in CI", owner: OWNERS[0], status: "todo" },
    ],
    prBatches: [
      { batch: 1, label: "Seams", scope: "interfaces, folder moves", mergeGate: "Arch unit rules" },
      { batch: 2, label: "Extract billing context", scope: "invoice module", mergeGate: "Integration tests" },
      { batch: 3, label: "Event contracts", scope: "async boundaries", mergeGate: "Consumer tests" },
    ],
    riskGates: [
      { id: "rg_arch_1", name: "Coupling", criterion: "No new circular imports", owner: "Platform" },
      { id: "rg_arch_2", name: "Operability", criterion: "Dashboards cover new service boundaries", owner: "SRE" },
    ],
    risks: [
      {
        title: "Partial extraction",
        impact: "Dual patterns in codebase",
        mitigation: "Time-box each extraction; delete old path same sprint",
      },
    ],
    successCriteria: [
      "Documented context map adopted by teams",
      "Reduced change failure rate on touched modules",
      "Mean time to diagnose reduced for top 3 incidents",
    ],
  },

  "Code modernization": {
    defaultTitle: (repo) => `Modernization roadmap — ${repo}`,
    summary: (brief, repo) =>
      `Incremental modernization for ${repo}: language features, dead code removal, and security hardening in reviewable batches. ${brief}`,
    objectives: (brief) => [
      "Improve maintainability and security posture without feature freeze",
      "Replace deprecated patterns with org-standard approaches",
      brief,
    ],
    assumptions: ["Codemods available for mechanical changes", "Sonar/ESLint rules enforce new standards"],
    stackDetected: ["TypeScript 5.x", "ESLint", "Jest", "npm"],
    roadmap: [
      {
        id: "mod_1",
        phase: "discovery",
        title: "Baseline quality scan",
        detail: "Lint debt, deprecated APIs, secret patterns, copy-paste hotspots",
        meta: "Week 1",
        durationWeeks: "1",
      },
      {
        id: "mod_2",
        phase: "design",
        title: "Prioritization rubric",
        detail: "Score files by risk, churn, and customer impact",
        meta: "Top 20 targets",
        durationWeeks: "1",
      },
      {
        id: "mod_3",
        phase: "build",
        title: "Mechanical refactors",
        detail: "Codemods, strict typing, async error handling",
        meta: "Weekly batches",
        durationWeeks: "2",
      },
      {
        id: "mod_4",
        phase: "validate",
        title: "Regression & security",
        detail: "Diff coverage, SAST on touched files",
        meta: "Security gate",
        durationWeeks: "1",
      },
      {
        id: "mod_5",
        phase: "ship",
        title: "Policy enforcement",
        detail: "Turn warnings into errors in CI for new code",
        meta: "Complete",
        durationWeeks: "1",
      },
    ],
    tasks: [
      { title: "Enable strict TS compiler options per package", owner: OWNERS[0], status: "todo" },
      { title: "Replace legacy HTTP client with fetch wrapper", owner: OWNERS[1], status: "todo" },
      { title: "Remove unused exports and dead routes", owner: OWNERS[1], status: "todo" },
      { title: "Standardize error types across handlers", owner: OWNERS[1], status: "todo" },
      { title: "Add coverage thresholds on modernized packages", owner: OWNERS[2], status: "todo" },
    ],
    prBatches: [
      { batch: 1, label: "Tooling", scope: "eslint, tsconfig strict", mergeGate: "Lint clean on main" },
      { batch: 2, label: "Core lib", scope: "shared utils modernization", mergeGate: "Unit coverage" },
      { batch: 3, label: "Handlers", scope: "route handlers + validation", mergeGate: "SAST clean" },
    ],
    riskGates: [
      { id: "rg_mod_1", name: "Quality bar", criterion: "No increase in bug churn vs 4-week avg", owner: "Platform" },
      { id: "rg_mod_2", name: "Security", criterion: "No new high findings in touched paths", owner: "Security" },
    ],
    risks: [
      {
        title: "Codemod false positives",
        impact: "Subtle runtime bugs",
        mitigation: "Human review on generated diffs; expand characterization tests",
      },
    ],
    successCriteria: [
      "Strict mode enabled for entire package tree",
      "Deprecated pattern count reduced 80%",
      "Median PR review time stable",
    ],
  },

  "Repository restructuring": {
    defaultTitle: (repo) => `Repository restructure — ${repo}`,
    summary: (brief, repo) =>
      `Monorepo / multi-package restructure for ${repo} with history preservation, CI graph updates, and consumer migration. ${brief}`,
    objectives: (brief) => [
      "Improve build times and ownership clarity via package boundaries",
      "Migrate CI and release pipelines with zero downtime",
      brief,
    ],
    assumptions: ["Git history retention required", "Packages publish independently or via workspace"],
    stackDetected: ["npm workspaces", "Turborepo", "GitHub Actions"],
    roadmap: [
      {
        id: "repo_1",
        phase: "discovery",
        title: "Package boundary proposal",
        detail: "Map folders to packages; define public APIs",
        meta: "Week 1",
        durationWeeks: "1",
      },
      {
        id: "repo_2",
        phase: "design",
        title: "CI/CD graph",
        detail: "Affected detection, cache keys, and release order",
        meta: "Platform review",
        durationWeeks: "1",
      },
      {
        id: "repo_3",
        phase: "build",
        title: "Physical moves",
        detail: "git mv, workspace manifests, import path updates",
        meta: "PR batch #1–#3",
        durationWeeks: "2",
      },
      {
        id: "repo_4",
        phase: "validate",
        title: "Build & publish dry-run",
        detail: "Verify artifacts and consumer installs",
        meta: "Release gate",
        durationWeeks: "1",
      },
      {
        id: "repo_5",
        phase: "ship",
        title: "Cutover & comms",
        detail: "Update docs, templates, and CODEOWNERS",
        meta: "Complete",
        durationWeeks: "1",
      },
    ],
    tasks: [
      { title: "Draft target directory layout", owner: OWNERS[0], status: "todo" },
      { title: "Update CODEOWNERS and path rules", owner: OWNERS[4], status: "todo" },
      { title: "Configure workspace tooling", owner: OWNERS[0], status: "todo" },
      { title: "Fix internal import paths via codemod", owner: OWNERS[1], status: "todo" },
      { title: "Split CI jobs by package", owner: OWNERS[3], status: "todo" },
      { title: "Validate npm publish / docker build", owner: OWNERS[3], status: "todo" },
    ],
    prBatches: [
      { batch: 1, label: "Scaffold", scope: "workspaces, turbo config", mergeGate: "CI green" },
      { batch: 2, label: "Move packages", scope: "apps + libs split", mergeGate: "E2E monorepo" },
      { batch: 3, label: "Cleanup", scope: "remove legacy paths", mergeGate: "Release dry-run" },
    ],
    riskGates: [
      { id: "rg_repo_1", name: "Build integrity", criterion: "Full graph build < prior P95 time", owner: "Platform" },
      { id: "rg_repo_2", name: "Consumers", criterion: "Internal dependents install without overrides", owner: "Backend" },
    ],
    risks: [
      {
        title: "Broken relative imports",
        impact: "CI widespread failure",
        mitigation: "Automated import rewriter; batch size limits",
      },
    ],
    successCriteria: [
      "All packages build from clean clone",
      "CODEOWNERS reflects new boundaries",
      "Developer setup doc updated",
    ],
  },
}

export function isAiPlanningTaskTag(value: string): value is AiPlanningTaskTag {
  return (aiPlanningTaskTags as readonly string[]).includes(value)
}

export function enrichPlan(plan: AiPlan): AiPlan {
  if (plan.roadmap && plan.roadmap.length > 0 && plan.prBatches && plan.prBatches.length > 0) {
    return plan
  }
  const type = plan.initiativeType
  if (!type || !isAiPlanningTaskTag(type)) return plan

  const brief = plan.userBrief?.trim() || plan.summary
  const merged = buildPlanFromInitiative({
    repositoryId: plan.repositoryId,
    repositoryLabel: plan.repositoryLabel,
    initiativeType: type,
    title: plan.title,
    brief,
  })

  return {
    ...merged,
    id: plan.id,
    status: plan.status,
    updatedAt: plan.updatedAt,
    taskCount: plan.taskCount || merged.taskCount,
    tasks: plan.tasks?.length ? plan.tasks : merged.tasks,
    userBrief: plan.userBrief ?? merged.userBrief,
  }
}

export function buildPlanFromInitiative(input: BuildPlanInput): AiPlan {
  const type = isAiPlanningTaskTag(input.initiativeType)
    ? input.initiativeType
    : "Feature implementation"
  const template = templates[type]
  const brief = input.brief.trim()
  const id = `plan_${Date.now()}`
  const tasks = tasksWithIds(template.tasks, id)

  return {
    id,
    title: input.title?.trim() || template.defaultTitle(input.repositoryLabel),
    repositoryId: input.repositoryId,
    repositoryLabel: input.repositoryLabel,
    status: "in_review",
    taskCount: tasks.length,
    riskGates: template.riskGates.length,
    updatedAt: new Date().toISOString(),
    summary: template.summary(brief, input.repositoryLabel),
    initiativeType: type,
    userBrief: brief,
    objectives: template.objectives(brief),
    assumptions: template.assumptions,
    stackDetected: template.stackDetected,
    roadmap: template.roadmap,
    tasks,
    prBatches: template.prBatches,
    riskGateDetails: template.riskGates,
    risks: template.risks,
    successCriteria: template.successCriteria,
    estimatedWeeks: template.roadmap.reduce(
      (sum, phase) => sum + Number(phase.durationWeeks ?? "1"),
      0
    ),
  }
}