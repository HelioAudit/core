import { Link, useNavigate } from "react-router-dom"
import { Bell, ChevronsUpDown, Moon, Sun } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { GlobalSearch } from "@/components/layout/global-search"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useTheme } from "@/components/theme-provider"
import { useMockStore } from "@/hooks/use-mock-store"
import { initials } from "@/lib/format"
import { clearSession } from "@/lib/auth/session"
import { useAuth } from "@/providers/auth-provider"

export function AppTopbar() {
  const { session } = useMockStore()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()
  const resolvedDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border/80 bg-background/80 px-3 backdrop-blur-md md:px-4">
      <SidebarTrigger className="-ms-1" />
      <WorkspaceSwitcher workspaceName={session.workspace.name} />
      <GlobalSearch />
      <Button
        variant="ghost"
        size="icon"
        className="ms-auto md:ms-0"
        aria-label={resolvedDark ? "Switch to light theme" : "Switch to dark theme"}
        onClick={() => setTheme(resolvedDark ? "light" : "dark")}
      >
        {resolvedDark ? <Sun /> : <Moon />}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Merge gate blocked payments-api #918</DropdownMenuItem>
          <DropdownMenuItem>Whole-branch scan finished on payments-api</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 gap-2 px-1.5">
            <Avatar size="sm">
              <AvatarFallback>{initials(session.user.name)}</AvatarFallback>
            </Avatar>
            <span className="hidden max-w-28 truncate text-sm md:inline">
              {session.user.name}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col">
              <span className="text-sm font-medium">{session.user.name}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {session.user.email}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/settings/profile">Profile</Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              logout()
              clearSession()
              navigate("/login", { replace: true })
            }}
          >
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}

function WorkspaceSwitcher({ workspaceName }: { workspaceName: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="hidden max-w-56 gap-2 md:flex">
          <span className="truncate">{workspaceName}</span>
          <ChevronsUpDown className="size-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>Workspace</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>{workspaceName}</DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/settings/workspace">Manage workspace</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}