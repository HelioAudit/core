import { Check, Sparkles } from "lucide-react"
import { Link } from "react-router-dom"

import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { GeneratePlanDialog } from "@/features/planning/generate-plan-dialog"
import { useMockStore } from "@/hooks/use-mock-store"
import { aiPlanRoadmapSteps, aiPlanningTaskTags, type AiPlanStatus } from "@/mocks/ai-plans"
import { relativeTime } from "@/lib/format"

function PlanStatusBadge({ status }: { status: AiPlanStatus }) {
  const labels: Record<AiPlanStatus, string> = {
    draft: "Draft",
    in_review: "In review",
    approved: "Approved",
    in_progress: "In progress",
    completed: "Completed",
  }
  const variant =
    status === "in_progress"
      ? "default"
      : status === "approved"
        ? "secondary"
        : "outline"
  return <Badge variant={variant}>{labels[status]}</Badge>
}

export function AiPlanningPage() {
  const { getAiPlans } = useMockStore()
  const plans = getAiPlans()
  const active = plans.filter((p) => p.status === "in_progress" || p.status === "in_review")

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="AI planning"
        description="Structured implementation plans from repository context—migrations, features, refactors, and modernization."
        actions={
          <GeneratePlanDialog>
            <Button type="button">
              <Sparkles className="size-4" />
              Generate plan
            </Button>
          </GeneratePlanDialog>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <Card className="p-5">
          <p className="text-sm font-medium text-foreground">Example planning tasks</p>
          <ul className="mt-4 space-y-2">
            {aiPlanningTaskTags.map((tag) => (
              <li key={tag} className="flex gap-2 text-sm text-muted-foreground">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                {tag}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            {active.length} plan{active.length === 1 ? "" : "s"} active in this workspace.
          </p>
        </Card>

        <Card className="p-5">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Sample roadmap (NestJS migration)
          </p>
          <ol className="relative space-y-3 border-l border-border pl-4">
            {aiPlanRoadmapSteps.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="absolute -left-[21px] top-1 size-2.5 rounded-full bg-primary" />
                <p className="text-sm font-medium">{step.title}</p>
                <p className="text-sm text-muted-foreground">{step.detail}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {step.meta}
                  {i === aiPlanRoadmapSteps.length - 1 ? "" : ` · step ${i + 1}`}
                </p>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Plan</TableHead>
              <TableHead>Repository</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tasks</TableHead>
              <TableHead>Risk gates</TableHead>
              <TableHead>Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plans.map((plan) => (
              <TableRow key={plan.id}>
                <TableCell>
                  <Link
                    to={`/planning/${plan.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {plan.title}
                  </Link>
                  <p className="mt-0.5 max-w-lg truncate text-sm text-muted-foreground">
                    {plan.userBrief ?? plan.summary}
                  </p>
                </TableCell>
                <TableCell>
                  <Link
                    to={`/repositories/${plan.repositoryId}`}
                    className="font-mono text-sm text-muted-foreground hover:text-primary hover:underline"
                  >
                    {plan.repositoryLabel}
                  </Link>
                </TableCell>
                <TableCell>
                  <PlanStatusBadge status={plan.status} />
                </TableCell>
                <TableCell>{plan.taskCount}</TableCell>
                <TableCell>{plan.riskGates}</TableCell>
                <TableCell className="text-muted-foreground">
                  {relativeTime(plan.updatedAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}