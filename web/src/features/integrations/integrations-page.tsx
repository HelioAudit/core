import { Link } from "react-router-dom"

import { IntegrationIcon } from "@/components/domain/integration-icon"
import { IntegrationStatusBadge } from "@/components/domain/integration-status-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useMockStore } from "@/hooks/use-mock-store"

const categoryLabels = {
  git: "Git providers",
  ci: "CI / CD",
  collaboration: "Collaboration",
} as const

export function IntegrationsPage() {
  const { integrations: items } = useMockStore()
  const grouped = {
    git: items.filter((i) => i.category === "git"),
    ci: items.filter((i) => i.category === "ci"),
    collaboration: items.filter((i) => i.category === "collaboration"),
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8">
      <PageHeader
        title="Integrations"
        description="Connect Git, CI/CD, and collaboration tools to your workspace."
      />

      {(Object.keys(grouped) as Array<keyof typeof grouped>).map((category) => (
        <section key={category} className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {categoryLabels[category]}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {grouped[category].map((integration) => (
              <Card key={integration.id} size="sm">
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-3">
                    <IntegrationIcon
                      provider={integration.slug}
                      size="md"
                      showTile
                    />
                    <CardTitle className="text-base">{integration.name}</CardTitle>
                  </div>
                  <IntegrationStatusBadge status={integration.status} />
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {integration.description}
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/integrations/${integration.slug}`}>
                      {integration.status === "connected" ? "Manage" : "Connect"}
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
