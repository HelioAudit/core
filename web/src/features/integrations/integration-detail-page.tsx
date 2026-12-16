import { Navigate, useParams } from "react-router-dom"

import { IntegrationIcon } from "@/components/domain/integration-icon"
import { IntegrationStatusBadge } from "@/components/domain/integration-status-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMockStore } from "@/hooks/use-mock-store"
import { relativeTime } from "@/lib/format"
import type { IntegrationProvider } from "@/mocks/types"

export function IntegrationDetailPage() {
  const { provider = "" } = useParams()
  const { getIntegrationBySlug, actions } = useMockStore()
  const integration = getIntegrationBySlug(provider as IntegrationProvider)

  if (!integration) {
    return <Navigate to="/integrations" replace />
  }

  const connected = integration.status === "connected"

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Integrations", href: "/integrations" },
          { label: integration.name },
        ]}
        title={
          <span className="inline-flex items-center gap-3">
            <IntegrationIcon provider={integration.slug} size="lg" showTile />
            {integration.name}
          </span>
        }
        description={integration.description}
      />

      <IntegrationStatusBadge status={integration.status} />

      <Card>
        <CardHeader>
          <CardTitle>Connection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {connected && integration.connectedAt ? (
            <p className="text-sm text-muted-foreground">
              Connected {relativeTime(integration.connectedAt)}
            </p>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="token">Personal access token</Label>
            <Input
              id="token"
              type="password"
              placeholder="••••••••••••"
              disabled={connected}
              defaultValue={connected ? "ghp_••••••••••••••••" : ""}
            />
          </div>
          <div className="flex gap-2">
            <Button
              disabled={connected}
              onClick={() =>
                actions.setIntegrationStatus(integration.slug, "connected")
              }
            >
              Connect
            </Button>
            {connected ? (
              <Button
                variant="destructive"
                onClick={() =>
                  actions.setIntegrationStatus(integration.slug, "disconnected")
                }
              >
                Disconnect
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}