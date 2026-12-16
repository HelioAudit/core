import { useState } from "react"

import { PageHeader } from "@/components/layout/page-header"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { getPolicies } from "@/mocks"
import type { Policy } from "@/mocks/types"

export function PoliciesPage() {
  const [items, setItems] = useState<Policy[]>(() => getPolicies())

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageHeader
        title="Policies"
        description="Control merge gates, scanners, and review policies."
      />

      <PoliciesList items={items} onToggle={setItems} />
    </div>
  )
}

function PoliciesList({
  items,
  onToggle,
}: {
  items: Policy[]
  onToggle: (next: Policy[]) => void
}) {
  return (
    <div className="space-y-3">
      {items.map((policy) => (
        <Card key={policy.id} size="sm">
          <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
            <div className="min-w-0">
              <CardTitle className="text-base">{policy.name}</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {policy.description}
              </p>
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                {policy.key}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor={policy.id} className="sr-only">
                {policy.name}
              </Label>
              <Switch
                id={policy.id}
                checked={policy.enabled}
                onCheckedChange={(enabled) =>
                  onToggle(
                    items.map((p) => (p.id === policy.id ? { ...p, enabled } : p))
                  )
                }
              />
            </div>
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}