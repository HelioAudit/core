import { Link } from "react-router-dom"
import { Bar, BarChart, Cell, XAxis, YAxis } from "recharts"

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
import { relativeTime } from "@/lib/format"
import { useMockStore } from "@/hooks/use-mock-store"

const chartConfig = {
  score: { label: "Security score", color: "var(--primary)" },
} satisfies ChartConfig

function scoreFill(score: number) {
  if (score >= 80) return "var(--sev-low)"
  if (score >= 70) return "var(--sev-medium)"
  if (score >= 60) return "var(--sev-high)"
  return "var(--sev-critical)"
}

export function RepoHealth() {
  const { repositories } = useMockStore()
  const repos = [...repositories]
    .sort((a, b) => a.securityScore - b.securityScore)
    .map((repo) => ({
      ...repo,
      shortName: repo.fullName.split("/").pop() ?? repo.fullName,
    }))

  return (
    <Card className="helio-card-lift min-w-0 bg-card/90 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Repository health</CardTitle>
        <CardDescription>Lowest scores need attention first.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ChartContainer
          config={chartConfig}
          className="aspect-[4/3] w-full min-h-52"
        >
          <BarChart
            data={repos}
            layout="vertical"
            margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
            barCategoryGap="18%"
            accessibilityLayer
          >
            <defs>
              {repos.map((repo) => (
                <linearGradient
                  key={`grad-${repo.id}`}
                  id={`repo-score-${repo.id}`}
                  x1="0"
                  x2="1"
                  y1="0"
                  y2="0"
                >
                  <stop
                    offset="0%"
                    stopColor={scoreFill(repo.securityScore)}
                    stopOpacity={0.45}
                  />
                  <stop
                    offset="100%"
                    stopColor={scoreFill(repo.securityScore)}
                    stopOpacity={1}
                  />
                </linearGradient>
              ))}
            </defs>
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis
              type="category"
              dataKey="shortName"
              width={72}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.3 }}
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value) => (
                    <span className="font-mono font-medium">{value}/100</span>
                  )}
                />
              }
            />
            <Bar
              dataKey="securityScore"
              radius={[0, 5, 5, 0]}
              barSize={16}
              animationDuration={800}
              animationEasing="ease-out"
            >
              {repos.map((repo) => (
                <Cell key={repo.id} fill={`url(#repo-score-${repo.id})`} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>

        <ul className="space-y-2 border-t border-border/80 pt-3">
          {repos.map((repo) => (
            <li key={repo.id} className="flex items-center justify-between gap-2 text-xs">
              <Link
                to={`/repositories/${repo.id}`}
                className="truncate font-mono text-primary hover:underline"
              >
                {repo.fullName}
              </Link>
              <span className="shrink-0 text-muted-foreground">
                {repo.openFindings} open · {relativeTime(repo.lastScannedAt)}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}