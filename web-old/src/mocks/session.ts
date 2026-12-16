import type { MockSession } from "@/mocks/types"

export const session: MockSession = {
  user: {
    id: "usr_maya",
    name: "Maya Chen",
    email: "maya@acme.dev",
  },
  organization: {
    id: "org_acme",
    name: "Acme",
    slug: "acme",
  },
  workspace: {
    id: "ws_acme",
    organizationId: "org_acme",
    name: "Acme Engineering",
    slug: "acme",
  },
  plan: "pro_plus",
}
