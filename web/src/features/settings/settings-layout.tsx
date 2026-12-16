import { Navigate, Outlet } from "react-router-dom"

import { PageHeader } from "@/components/layout/page-header"
import { SettingsNav } from "@/features/settings/settings-nav"
import { Card } from "@/components/ui/card"

export function SettingsLayout() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader title="Settings" description="Workspace and account preferences" />
      <div className="grid gap-6 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <Card className="h-fit p-3">
          <SettingsNav />
        </Card>
        <Outlet />
      </div>
    </div>
  )
}

export function SettingsIndexRedirect() {
  return <Navigate to="/settings/profile" replace />
}