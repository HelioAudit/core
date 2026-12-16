import type { ActivityItem } from "@/mocks/types"

export const activity: ActivityItem[] = [
  {
    id: "act_1",
    kind: "scan",
    title: "Whole-branch scan completed",
    detail: "acme/payments-api · 14 open findings",
    at: "2026-12-01T05:42:00.000Z",
  },
  {
    id: "act_2",
    kind: "finding",
    title: "Critical finding opened",
    detail: "F-1001 · SQL injection in tenant filter",
    at: "2026-12-01T05:40:00.000Z",
  },
  {
    id: "act_3",
    kind: "review",
    title: "AI pull request review finished",
    detail: "acme/web-app #482 · 3 security notes",
    at: "2026-12-01T04:26:00.000Z",
  },
  {
    id: "act_4",
    kind: "scan",
    title: "Secrets scan flagged a credential",
    detail: "acme/infra-templates · .env.example:12",
    at: "2026-12-01T04:10:00.000Z",
  },
  {
    id: "act_5",
    kind: "policy",
    title: "Merge gate blocked a PR",
    detail: "acme/payments-api #918 · critical unresolved",
    at: "2026-11-30T23:04:00.000Z",
  },
]
