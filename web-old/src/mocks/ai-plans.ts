export type AiPlanStatus = "draft" | "in_review" | "approved" | "in_progress" | "completed"

export type AiPlanTask = {
  id: string
  title: string
  owner: string
  status: "todo" | "in_progress" | "done"
}

export type AiPlanRoadmapPhase = {
  id: string
  title: string
  detail: string
  meta: string
  phase: "discovery" | "design" | "build" | "validate" | "ship"
  durationWeeks?: string
}

export type AiPlanPrBatch = {
  batch: number
  label: string
  scope: string
  mergeGate: string
}

export type AiPlanRiskGate = {
  id: string
  name: string
  criterion: string
  owner: string
}

export type AiPlan = {
  id: string
  title: string
  repositoryId: string
  repositoryLabel: string
  status: AiPlanStatus
  taskCount: number
  riskGates: number
  updatedAt: string
  summary: string
  initiativeType?: string
  userBrief?: string
  objectives?: string[]
  assumptions?: string[]
  stackDetected?: string[]
  estimatedWeeks?: number
  tasks?: AiPlanTask[]
  roadmap?: AiPlanRoadmapPhase[]
  prBatches?: AiPlanPrBatch[]
  riskGateDetails?: AiPlanRiskGate[]
  risks?: { title: string; impact: string; mitigation: string }[]
  successCriteria?: string[]
}

export type AiPlanningTaskTag = (typeof aiPlanningTaskTags)[number]

export const aiPlanningTaskTags = [
  "Framework migrations",
  "API redesigns",
  "Feature implementation",
  "Architecture improvements",
  "Code modernization",
  "Repository restructuring",
] as const

/** Sample timeline for marketing-style preview on list page only. */
export const aiPlanRoadmapSteps = [
  {
    title: "Scope & inventory repositories",
    detail: "Map packages, services, and shared libs",
    meta: "3 repos · NestJS + Prisma",
  },
  {
    title: "Generate migration plan",
    detail: "Break work into sequenced workstreams",
    meta: "12 tasks · 4 streams",
  },
  {
    title: "Identify breaking API changes",
    detail: "Flag contract diffs and consumers",
    meta: "7 endpoints · 2 high-risk",
  },
  {
    title: "Sequence PR batches",
    detail: "Order merges to keep main shippable",
    meta: "PR #1–#6 · gated",
  },
  {
    title: "Assign owners & risk gates",
    detail: "Route reviews by ownership map",
    meta: "4 owners · 2 gates",
  },
  {
    title: "Ship with continuous review",
    detail: "Security and quality checks on every batch merge",
    meta: "CI + PR checks",
  },
] as const

export const aiPlans: AiPlan[] = [
  {
    id: "plan_migrate_nest",
    title: "NestJS 10 → 11 workspace migration",
    repositoryId: "repo_payments",
    repositoryLabel: "acme/payments-api",
    status: "in_progress",
    taskCount: 10,
    riskGates: 2,
    updatedAt: "2026-12-02T09:00:00.000Z",
    summary:
      "Sequenced upgrade for acme/payments-api with compatibility inventory, batched dependency bumps, and security regression gates. Scope: Move payments-api to NestJS 11 while keeping weekly releases and zero auth regressions.",
    initiativeType: "Framework migrations",
    userBrief:
      "Move payments-api to NestJS 11 while keeping weekly releases and zero auth regressions.",
    objectives: [
      "Upgrade framework and peer dependencies without blocking mainline releases",
      "Document breaking changes and consumer impact before each merge batch",
      "Move payments-api to NestJS 11 while keeping weekly releases and zero auth regressions.",
    ],
    assumptions: [
      "CI runs unit, integration, and contract tests on every PR batch",
      "Feature flags available for risky runtime behavior changes",
    ],
    stackDetected: ["TypeScript", "NestJS", "Prisma", "PostgreSQL", "Jest"],
    estimatedWeeks: 7,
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
        detail: "Apply NestJS 11 majors; fix compile-time and decorator/guard API deltas",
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
      { id: "t1", title: "Export SBOM and lockfile diff", owner: "Platform", status: "done" },
      { id: "t2", title: "Bump NestJS core packages", owner: "Jamie", status: "done" },
      { id: "t3", title: "Fix breaking guard APIs", owner: "Alex", status: "in_progress" },
      { id: "t4", title: "Regenerate OpenAPI clients", owner: "Priya", status: "todo" },
      { id: "t5", title: "Run load test on staging post-upgrade", owner: "SRE", status: "todo" },
    ],
    prBatches: [
      { batch: 1, label: "Toolchain", scope: "eslint, jest, tsconfig, CI images", mergeGate: "Unit tests green" },
      { batch: 2, label: "Framework core", scope: "nestjs core, platform-express, guards", mergeGate: "Integration + OpenAPI diff" },
      { batch: 3, label: "Adapters", scope: "ORM, message brokers, observability SDKs", mergeGate: "SCA + staging soak 24h" },
    ],
    riskGateDetails: [
      { id: "rg_fm_1", name: "Contract stability", criterion: "No unintended OpenAPI breaking changes", owner: "Backend" },
      { id: "rg_fm_2", name: "Security posture", criterion: "Zero new critical/high findings vs baseline", owner: "Security" },
    ],
    successCriteria: [
      "All services on NestJS 11 in production",
      "P95 latency within 5% of pre-migration baseline",
      "No Sev-1 incidents attributable to upgrade within 14 days",
    ],
  },
  {
    id: "plan_api_v2",
    title: "Billing API v2 redesign",
    repositoryId: "repo_payments",
    repositoryLabel: "acme/payments-api",
    status: "in_review",
    taskCount: 8,
    riskGates: 3,
    updatedAt: "2026-11-30T16:00:00.000Z",
    summary:
      "Versioned API rollout for acme/payments-api with tenant-safe authz, consumer migration windows, and contract tests. Redesign billing endpoints for multi-tenant isolation and consistent pagination.",
    initiativeType: "API redesigns",
    userBrief: "Redesign billing endpoints for multi-tenant isolation and consistent pagination.",
    estimatedWeeks: 6,
  },
  {
    id: "plan_checkout",
    title: "Checkout SDK modernization",
    repositoryId: "repo_web",
    repositoryLabel: "acme/web-app",
    status: "approved",
    taskCount: 7,
    riskGates: 2,
    updatedAt: "2026-11-29T11:00:00.000Z",
    summary:
      "Incremental modernization for acme/web-app: split checkout SDK, CSP hardening, and staged rollout behind CHECKOUT_V2.",
    initiativeType: "Code modernization",
    userBrief: "Split checkout into isolated SDK package with stricter CSP and staged rollout.",
    estimatedWeeks: 5,
  },
]