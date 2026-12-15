import type { Policy } from "@/mocks/types"

export const policies: Policy[] = [
  {
    id: "pol_merge_gate",
    key: "security_pr_merge_gate",
    name: "Security PR merge gate",
    description: "Block merge when unresolved critical or high findings exist.",
    enabled: true,
  },
  {
    id: "pol_secrets",
    key: "secrets_block_commit",
    name: "Block secrets in PRs",
    description: "Fail review when validated secrets are detected in diffs.",
    enabled: true,
  },
  {
    id: "pol_sca",
    key: "sca_critical_deps",
    name: "Critical dependency policy",
    description: "Require upgrade path for critical CVEs in direct dependencies.",
    enabled: true,
  },
  {
    id: "pol_quality",
    key: "maintainability_threshold",
    name: "Maintainability threshold",
    description: "Warn when complexity or smell count exceeds team baseline.",
    enabled: false,
  },
  {
    id: "pol_sbom",
    key: "license_allowlist",
    name: "License allowlist",
    description: "Flag packages using licenses outside the approved org list.",
    enabled: true,
  },
]