import type { PullRequest } from "@/mocks/types"

export const pullRequests: PullRequest[] = [
  {
    id: "pr_918",
    repositoryId: "repo_payments",
    number: 918,
    title: "Add multi-tenant billing filters",
    author: "alex",
    branch: "feature/tenant-filters",
    state: "open",
    reviewState: "in_progress",
    findingCount: 15,
    updatedAt: "2026-12-01T04:20:00.000Z",
    summary:
      "AI review left 15 inline comments: 2 critical (SQL injection, tenant header trust), 4 high, 6 medium, 3 low. Merge blocked until parameterized queries, session-scoped tenant, and middleware tests land.",
  },
  {
    id: "pr_482",
    repositoryId: "repo_web",
    number: 482,
    title: "Upgrade checkout flow and payment SDK",
    author: "priya",
    branch: "feature/checkout-v2",
    state: "open",
    reviewState: "completed",
    findingCount: 15,
    updatedAt: "2026-12-01T04:26:00.000Z",
    summary:
      "15 inline comments on checkout v2: webhook verification, CSP, CSRF, payment amount trust, and dependency advisories.",
  },
  {
    id: "pr_210",
    repositoryId: "repo_infra",
    number: 210,
    title: "Rotate sample credentials in templates",
    author: "jordan",
    branch: "fix/sample-env",
    state: "open",
    reviewState: "pending",
    findingCount: 15,
    updatedAt: "2026-11-30T20:10:00.000Z",
    summary:
      "15 comments on credential rotation: sample secrets in templates, IAM scope, CI log leakage, and Terraform baselines.",
  },
  {
    id: "pr_77",
    repositoryId: "repo_obs",
    number: 77,
    title: "Expose internal metrics behind service auth",
    author: "sam",
    branch: "fix/metrics-auth",
    state: "merged",
    reviewState: "completed",
    findingCount: 15,
    updatedAt: "2026-11-29T14:33:00.000Z",
    summary:
      "15 comments (all addressed): metrics auth, JWKS rotation, pprof exposure, and Prometheus cardinality — merged after fixes.",
  },
  {
    id: "pr_901",
    repositoryId: "repo_edge",
    number: 901,
    title: "Harden edge TLS and rate limits",
    author: "taylor",
    branch: "feature/edge-hardening",
    state: "open",
    reviewState: "in_progress",
    findingCount: 15,
    updatedAt: "2026-12-01T02:15:00.000Z",
    summary:
      "15 comments on edge hardening: TLS 1.2+, rate-limit bypass headers, OCSP stapling, WAF ruleset age, and distroless images.",
  },
]