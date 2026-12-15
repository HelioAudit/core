import { useMemo } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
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
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { severityLabels } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useMockStore } from "@/hooks/use-mock-store"
import type { Severity } from "@/mocks/types"

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"]

const chartConfig = {
  count: { label: "Open findings" },
  critical: { label: "Critical", color: "var(--sev-critical)" },
  high: { label: "High", color: "var(--sev-high)" },
  medium: { label: "Medium", color: "var(--sev-medium)" },
  low: { label: "Low", color: "var(--sev-low)" },
} satisfies ChartConfig

function severityColor(severity: Severity) {
  return `var(--sev-${severity})`
}

export function SeverityChart() {
  const { getFindingsSummary } = useMockStore()
  const summary = getFindingsSummary()

  const barData = SEVERITY_ORDER.map((severity) => ({
    severity,
    label: severityLabels[severity],
    count: summary[severity],
  }))

  const total = useMemo(
    () => barData.reduce((sum, row) => sum + row.count, 0),
    [barData]
  )

  const pieData = barData
    .filter((row) => row.count > 0)
    .map((row) => ({
      name: row.label,
      value: row.count,
      key: row.severity,
      fill: severityColor(row.severity),
    }))

  return (
    <Card className="helio-card-lift min-w-0 bg-card/90 backdrop-blur-sm">
      <CardHeader className="gap-4">
        <div>
          <CardTitle>Open findings by severity</CardTitle>
          <CardDescription>
            Weighted view of unresolved issues in the workspace.
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          {SEVERITY_ORDER.map((severity) => {
            const count = summary[severity]
            const pct = total > 0 ? Math.round((count / total) * 100) : 0
            return (
              <span
                key={severity}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border border-border/80 bg-muted/30 px-2.5 py-1.5 text-xs",
                  count === 0 && "opacity-50"
                )}
              >
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: severityColor(severity) }}
                />
                <span className="text-muted-foreground">{severityLabels[severity]}</span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  {count}
                </span>
                {total > 0 ? (
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {pct}%
                  </span>
                ) : null}
              </span>
            )
          })}
        </div>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(10rem,0.65fr)] lg:items-center">
        <ChartContainer config={chartConfig} className="aspect-[5/3] w-full min-h-48">
          <BarChart
            data={barData}
            layout="vertical"
            margin={{ top: 4, right: 28, left: 4, bottom: 4 }}
            barCategoryGap="22%"
            accessibilityLayer
          >
            <defs>
              {SEVERITY_ORDER.map((severity) => (
                <linearGradient
                  key={severity}
                  id={`helio-bar-${severity}`}
                  x1="0"
                  x2="1"
                  y1="0"
                  y2="0"
                >
                  <stop offset="0%" stopColor={severityColor(severity)} stopOpacity={0.55} />
                  <stop offset="100%" stopColor={severityColor(severity)} stopOpacity={1} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid
              horizontal={false}
              strokeDasharray="4 4"
              className="stroke-border/50"
            />
            <XAxis type="number" hide domain={[0, "dataMax + 2"]} />
            <YAxis
              type="category"
              dataKey="label"
              width={72}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.35 }}
              content={<ChartTooltipContent hideLabel nameKey="label" />}
            />
            <Bar
              dataKey="count"
              radius={[0, 6, 6, 0]}
              barSize={22}
              animationDuration={850}
              animationEasing="ease-out"
            >
              {barData.map((row) => (
                <Cell key={row.severity} fill={`url(#helio-bar-${row.severity})`} />
              ))}
              <LabelList
                dataKey="count"
                position="right"
                className="fill-foreground font-mono text-xs"
              />
            </Bar>
          </BarChart>
        </ChartContainer>

        <div className="relative mx-auto w-full max-w-48">
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square w-full max-w-48"
          >
            <PieChart accessibilityLayer>
              <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
              <Pie
                data={pieData.length ? pieData : [{ name: "None", value: 1, key: "low", fill: "var(--muted)" }]}
                dataKey="value"
                nameKey="name"
                innerRadius="58%"
                outerRadius="88%"
                paddingAngle={pieData.length > 1 ? 3 : 0}
                strokeWidth={2}
                stroke="var(--card)"
                animationDuration={900}
                animationEasing="ease-out"
              >
                {(pieData.length ? pieData : [{ name: "None", value: 1, key: "low", fill: "var(--muted)" }]).map(
                  (entry) => (
                    <Cell
                      key={entry.key}
                      fill={entry.fill}
                      className="transition-opacity hover:opacity-90"
                    />
                  )
                )}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl font-medium tabular-nums">{total}</span>
            <span className="text-xs text-muted-foreground">open</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}