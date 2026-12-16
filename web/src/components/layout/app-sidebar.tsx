import { Link, useLocation } from "react-router-dom"

import { HelioAuditLogo } from "@/components/layout/helio-logo"
import { isNavItemActive, navGroups } from "@/components/layout/nav-config"
import { useMockStore } from "@/hooks/use-mock-store"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"

export function AppSidebar() {
  const location = useLocation()
  const { session, getCurrentPlan } = useMockStore()
  const plan = getCurrentPlan()

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="gap-3 px-3 py-3">
        <Link
          to="/dashboard"
          aria-label="HelioAudit"
          className="flex items-center gap-2 overflow-hidden rounded-md outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <HelioAuditLogo height={24} />
        </Link>
        <p className="truncate px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground group-data-[collapsible=icon]:hidden">
          {session.workspace.name}
        </p>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = item.href
                    ? isNavItemActive(location.pathname, item.href)
                    : false
                  const ready = Boolean(item.href)

                  return (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        asChild={ready}
                        isActive={isActive}
                        disabled={!ready}
                        tooltip={item.label}
                        className="transition-colors data-[active=true]:bg-primary/10 data-[active=true]:text-foreground"
                      >
                        {ready && item.href ? (
                          <Link to={item.href}>
                            <item.icon />
                            <span>{item.label}</span>
                          </Link>
                        ) : (
                          <>
                            <item.icon />
                            <span>{item.label}</span>
                          </>
                        )}
                      </SidebarMenuButton>
                      {item.badge ? (
                        <SidebarMenuBadge className="font-mono">
                          {item.badge}
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="p-3 group-data-[collapsible=icon]:hidden">
        <p className="rounded-lg border border-sidebar-border bg-sidebar-accent/50 px-2.5 py-2 text-xs text-muted-foreground">
          Plan: <span className="font-medium text-foreground">{plan.name}</span>
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}