import { BadgeCheck, FileText } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SeverityChart } from "@/features/dashboard/severity-chart"
import { FINDING_DETAIL_INCLUDES } from "@/lib/reports/catalog"
import { Badge } from "@/components/ui/badge"

export function ReportsFeaturePreview() {
  return (
    <section className="grid gap-4 lg:grid-cols-12 lg:items-stretch">
      <Card className="lg:col-span-7">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/60 pb-4">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            Security report
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["PDF", "CSV", "API"].map((format) => (
              <Badge key={format} variant="outline" className="font-mono text-[10px]">
                {format}
              </Badge>
            ))}
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <p className="mb-4 text-sm text-muted-foreground">
            Executive summary, metrics, and severity-weighted findings for
            engineering leaders and security teams.
          </p>
          <SeverityChart />
        </CardContent>
      </Card>

      <Card className="flex flex-col lg:col-span-5">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/60 pb-4">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            Finding detail
          </p>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <BadgeCheck className="size-3.5 text-primary" />
            Audit ready
          </span>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col pt-4">
          <CardTitle className="text-base font-medium">Each detailed finding includes</CardTitle>
          <ul className="mt-4 flex-1 divide-y divide-border/60">
            {FINDING_DETAIL_INCLUDES.map((label, index) => (
              <li key={label} className="flex items-center gap-3 py-3 text-sm">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/40 text-primary">
                  <FileText className="size-3.5" />
                </span>
                <span className="flex-1">{label}</span>
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </section>
  )
}