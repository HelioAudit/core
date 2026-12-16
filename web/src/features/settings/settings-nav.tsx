import { Link, useLocation } from "react-router-dom"

import { cn } from "@/lib/utils"

const links = [
  { label: "Profile", href: "/settings/profile" },
  { label: "Workspace", href: "/settings/workspace" },
  { label: "Billing", href: "/settings/billing" },
  { label: "Notifications", href: "/settings/notifications" },
] as const

export function SettingsNav() {
  const { pathname } = useLocation()

  return (
    <nav aria-label="Settings" className="flex flex-col gap-1">
      {links.map((link) => {
        const active = pathname === link.href
        return (
          <Link
            key={link.href}
            to={link.href}
            className={cn(
              "rounded-lg px-3 py-2 text-sm transition-colors",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}