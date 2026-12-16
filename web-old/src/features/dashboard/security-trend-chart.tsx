import { useMemo } from "react"
import { format, parseISO } from "date-fns"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart"
import { useMockStore } from "@/hooks/use-mock-store"

const chartConfig = {
  score: {
    label: "Security score",
    color: "var(--primary)",
  },
} satisfies ChartConfig

const TARGET_SCORE = 80

type TrendPoint = {
  label: string
  score: number
  findings: number
  repository: string
}

function TrendTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: TrendPoint }>
}) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="grid min-w-40 gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-2 text-xs shadow-xl">
      <p className="font-mono text-[11px] text-muted-foreground">{point.repository}</p>
      <div className="flex justify-between gap-4">
        <span className="text-muted-foreground">Score</span>
        <span className="font-mono font-medium tabular-nums">{point.score}/100</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-muted-foreground">Findings</span>
        <span className="font-mono font-medium tabular-nums">{point.findings}</span>
      </div>
    </div>
  )
}

export function SecurityTrendChart() {
  const { scans, getWorkspaceSecurityScore } = useMockStore()
  const workspaceScore = getWorkspaceSecurityScore()

  const data = useMemo<TrendPoint[]>(() => {
    const sorted = [...scans].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    )
    return sorted.slice(-10).map((scan) => ({
      label: format(parseISO(scan.createdAt), "MMM d"),
      score: scan.securityScore,
      findings: scan.totalFindings,
      repository: scan.repositoryLabel,
    }))
  }, [scans])

  const delta =
    data.length >= 2 ? data[data.length - 1].score - data[0].score : 0

  return (
    <Card className="helio-card-lift min-w-0 bg-card/90 backdrop-blur-sm">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <CardTitle>Security score trend</CardTitle>
          <CardDescription>
            Recent scan results across connected repositories.
          </CardDescription>
        </div>
        <div className="flex flex-wrap items-baseline gap-3 text-sm">
          <p className="font-mono text-3xl font-medium tabular-nums tracking-tight text-primary">
            {workspaceScore}
          </p>
          <span className="text-muted-foreground">workspace avg</span>
          {delta !== 0 ? (
            <span
              className={
                delta > 0
                  ? "rounded-full bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary"
                  : "rounded-full bg-destructive/10 px-2 py-0.5 font-mono text-xs text-destructive"
              }
            >
              {delta > 0 ? "+" : ""}
              {delta} pts
            </span>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-[21/9] w-full min-h-44">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
            accessibilityLayer
          >
            <defs>
              <linearGradient id="helioScoreFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.45} />
                <stop offset="85%" stopColor="var(--primary)" stopOpacity={0.05} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              strokeDasharray="4 4"
              className="stroke-border/60"
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={24}
            />
            <YAxis
              domain={[50, 100]}
              tickLine={false}
              axisLine={false}
              width={32}
              tickFormatter={(value) => `${value}`}
            />
            <ReferenceLine
              y={TARGET_SCORE}
              stroke="var(--muted-foreground)"
              strokeDasharray="6 4"
              strokeOpacity={0.45}
              label={{
                value: `Target ${TARGET_SCORE}`,
                position: "insideTopRight",
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />
            <ChartTooltip cursor={{ stroke: "var(--border)", strokeWidth: 1 }} content={<TrendTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill="url(#helioScoreFill)"
              dot={{
                r: 3,
                strokeWidth: 2,
                fill: "var(--background)",
                stroke: "var(--primary)",
              }}
              activeDot={{
                r: 5,
                strokeWidth: 2,
                fill: "var(--primary)",
                stroke: "var(--background)",
              }}
              animationDuration={900}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}