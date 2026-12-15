import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useMockStore } from "@/hooks/use-mock-store"

export function BillingSettingsPage() {
  const { session, getBillingPlans, getCurrentPlan, actions } = useMockStore()
  const plans = getBillingPlans()
  const current = getCurrentPlan()

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Current plan</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {session.workspace.name} is on{" "}
          <span className="font-medium text-foreground">{current.name}</span> (
          {current.priceLabel}).
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            size="sm"
            className={cn(plan.current && "ring-1 ring-primary/40")}
          >
            <CardHeader>
              <CardTitle className="text-base">{plan.name}</CardTitle>
              <p className="font-mono text-lg">{plan.priceLabel}</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="mt-4 w-full"
                variant={plan.current ? "secondary" : "default"}
                disabled={plan.current}
                onClick={() => actions.upgradePlan(plan.name)}
              >
                {plan.current ? "Current plan" : "Upgrade"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}