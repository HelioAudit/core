import type { LucideIcon } from "lucide-react"
import {
  Cable,
  Crosshair,
  FolderGit2,
  GitPullRequest,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  FileBarChart,
  Radar,
} from "lucide-react"

export type NavItem = {
  label: string
  icon: LucideIcon
  href?: string
  badge?: number
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" }],
  },
  {
    label: "Work",
    items: [
      { label: "Repositories", icon: FolderGit2, href: "/repositories" },
      { label: "Pull requests", icon: GitPullRequest, href: "/pull-requests" },
      { label: "AI planning", icon: Sparkles, href: "/planning" },
    ],
  },
  {
    label: "Risk",
    items: [
      { label: "Findings", icon: ShieldAlert, href: "/findings" },
      { label: "Scans", icon: ShieldCheck, href: "/scans" },
      { label: "Attack surface", icon: Crosshair, href: "/attack-surface" },
      { label: "Compliance", icon: ScrollText, href: "/compliance" },
    ],
  },
  {
    label: "Insights",
    items: [{ label: "Reports", icon: FileBarChart, href: "/reports" }],
  },
  {
    label: "Connect",
    items: [{ label: "Integrations", icon: Cable, href: "/integrations" }],
  },
  {
    label: "Admin",
    items: [
      { label: "Team", icon: Users, href: "/team" },
      { label: "Policies", icon: Radar, href: "/policies" },
      { label: "Settings", icon: Settings, href: "/settings/profile" },
    ],
  },
]

export function isNavItemActive(pathname: string, href: string) {
  if (href.startsWith("/settings")) {
    return pathname.startsWith("/settings")
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}