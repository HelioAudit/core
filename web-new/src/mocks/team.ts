import type { Membership } from "@/mocks/types"

export const members: Membership[] = [
  {
    id: "mem_1",
    userId: "usr_maya",
    workspaceId: "ws_acme",
    role: "owner",
    name: "Maya Chen",
    email: "maya@acme.dev",
  },
  {
    id: "mem_2",
    userId: "usr_alex",
    workspaceId: "ws_acme",
    role: "admin",
    name: "Alex Rivera",
    email: "alex@acme.dev",
  },
  {
    id: "mem_3",
    userId: "usr_priya",
    workspaceId: "ws_acme",
    role: "member",
    name: "Priya Shah",
    email: "priya@acme.dev",
  },
  {
    id: "mem_4",
    userId: "usr_jordan",
    workspaceId: "ws_acme",
    role: "member",
    name: "Jordan Lee",
    email: "jordan@acme.dev",
  },
  {
    id: "mem_5",
    userId: "usr_sam",
    workspaceId: "ws_acme",
    role: "viewer",
    name: "Sam Ortiz",
    email: "sam@acme.dev",
  },
]