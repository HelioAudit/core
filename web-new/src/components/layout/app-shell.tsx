import { AppSidebar } from "@/components/layout/app-sidebar"
import { AppTopbar } from "@/components/layout/app-topbar"
import { AnimatedOutlet } from "@/components/motion/animated-outlet"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export function AppShell() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-background">
        <AppTopbar />
        <div className="relative flex-1 overflow-auto">
          <div className="pointer-events-none absolute inset-0 helio-surface" aria-hidden />
          <div className="relative p-4 md:p-6">
            <AnimatedOutlet className="helio-page-enter mx-auto w-full" />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}