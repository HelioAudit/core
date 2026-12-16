import { Navigate, useParams, Link } from "react-router-dom"
import { CheckCircle2, Circle, ClipboardCopy, Download, Loader2 } from "lucide-react"

import { StatCard } from "@/components/domain/stat-card"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useMockStore } from "@/hooks/use-mock-store"
import { relativeTime } from "@/lib/format"
import type { AiPlanRoadmapPhase, AiPlanStatus, AiPlanTask } from "@/mocks/ai-plans"
import { cn } from "@/lib/utils"

const phaseLabel: Record<AiPlanRoadmapPhase["phase"], string> = {
  discovery: "Discovery",
  design: "Design",
  build: "Build",
  validate: "Validate",
  ship: "Ship",
}

const phaseClass: Record<AiPlanRoadmapPhase["phase"], string> = {
  discovery: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  design: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  build: "border-primary/30 bg-primary/10 text-primary",
  validate: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200",
  ship: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
}

function PlanStatusBadge({ status }: { status: AiPlanStatus }) {
  const labels: Record<AiPlanStatus, string> = {
    draft: "Draft",
    in_review: "In review",
    approved: "Approved",
    in_progress: "In progress",
    completed: "Completed",
  }
  return <Badge variant="secondary">{labels[status]}</Badge>
}

function TaskStatusIcon({ status }: { status: AiPlanTask["status"] }) {
  if (status === "done") return <CheckCircle2 className="size-4 text-primary" />
  if (status === "in_progress") return <Loader2 className="size-4 animate-spin text-muted-foreground" />
  return <Circle className="size-4 text-muted-foreground" />
}

export function AiPlanDetailPage() {
  const { planId = "" } = useParams()
  const { getAiPlanById, actions } = useMockStore()
  const plan = getAiPlanById(planId)

  if (!plan) {
    return <Navigate to="/planning" replace />
  }

  const tasks = plan.tasks ?? []
  const roadmap = plan.roadmap ?? []

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "AI planning", href: "/planning" },
          { label: plan.title },
        ]}
        title={plan.title}
        description={`${plan.initiativeType ?? "Engineering plan"} · ${plan.repositoryLabel} · updated ${relativeTime(plan.updatedAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => actions.exportAiPlanMarkdown(plan.id)}
            >
              <Download className="size-4" />
              Export .md
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void actions.copyAiPlanMarkdown(plan.id)}
            >
              <ClipboardCopy className="size-4" />
              Copy for agent
            </Button>
            <PlanStatusBadge status={plan.status} />
          </div>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Tasks" value={plan.taskCount} hint="Workstream items" />
        <StatCard label="Risk gates" value={plan.riskGates} hint="Must pass before ship" />
        <StatCard
          label="Est. duration"
          value={plan.estimatedWeeks ? `${plan.estimatedWeeks}w` : "—"}
          hint="Phased roadmap"
        />
        <StatCard label="PR batches" value={plan.prBatches?.length ?? 0} hint="Merge sequence" />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Initiative summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>{plan.summary}</p>
            {plan.userBrief ? (
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-foreground">
                  Requested scope
                </p>
                <p className="mt-2 text-foreground/90">{plan.userBrief}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Objectives</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 ps-5 text-sm text-muted-foreground">
              {(plan.objectives ?? []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {plan.stackDetected?.length ? (
              <div className="mt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Detected stack
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {plan.stackDetected.map((tech) => (
                    <Badge key={tech} variant="outline" className="font-mono text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {plan.assumptions?.length ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assumptions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
              {plan.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      {roadmap.length ? (
        <Card className="overflow-hidden p-0">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Phased roadmap</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Phase</TableHead>
                <TableHead>Milestone</TableHead>
                <TableHead>Detail</TableHead>
                <TableHead>Timing</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roadmap.map((step) => (
                <TableRow key={step.id}>
                  <TableCell>
                    <Badge variant="outline" className={cn("font-normal", phaseClass[step.phase])}>
                      {phaseLabel[step.phase]}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{step.title}</TableCell>
                  <TableCell className="max-w-md text-sm text-muted-foreground">
                    {step.detail}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {step.meta}
                    {step.durationWeeks ? ` · ${step.durationWeeks}w` : ""}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {plan.prBatches?.length ? (
        <Card className="overflow-hidden p-0">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">PR merge batches</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">#</TableHead>
                <TableHead>Stream</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Merge gate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plan.prBatches.map((batch) => (
                <TableRow key={batch.batch}>
                  <TableCell className="font-mono tabular-nums">{batch.batch}</TableCell>
                  <TableCell className="font-medium">{batch.label}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{batch.scope}</TableCell>
                  <TableCell className="text-sm">{batch.mergeGate}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {tasks.length ? (
        <Card className="overflow-hidden p-0">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Workstream tasks</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10" />
                <TableHead>Task</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell>
                    <TaskStatusIcon status={task.status} />
                  </TableCell>
                  <TableCell>{task.title}</TableCell>
                  <TableCell>{task.owner}</TableCell>
                  <TableCell className="capitalize">{task.status.replace("_", " ")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {plan.riskGateDetails?.length ? (
        <Card className="overflow-hidden p-0">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Risk gates</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Gate</TableHead>
                <TableHead>Criterion</TableHead>
                <TableHead>Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plan.riskGateDetails.map((gate) => (
                <TableRow key={gate.id}>
                  <TableCell className="font-medium">{gate.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{gate.criterion}</TableCell>
                  <TableCell>{gate.owner}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {plan.risks?.length ? (
        <Card className="overflow-hidden p-0">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Risks & mitigations</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Risk</TableHead>
                <TableHead>Impact</TableHead>
                <TableHead>Mitigation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plan.risks.map((risk) => (
                <TableRow key={risk.title}>
                  <TableCell className="font-medium">{risk.title}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{risk.impact}</TableCell>
                  <TableCell className="text-sm">{risk.mitigation}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {plan.successCriteria?.length ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Success criteria</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
              {plan.successCriteria.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <p className="text-sm text-muted-foreground">
        Repository{" "}
        <Link
          to={`/repositories/${plan.repositoryId}`}
          className="font-mono text-primary hover:underline"
        >
          {plan.repositoryLabel}
        </Link>
      </p>
    </div>
  )
}