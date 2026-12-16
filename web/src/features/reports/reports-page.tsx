import { Link } from "react-router-dom"
import { ChevronDown, Download, FileText } from "lucide-react"

import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { GenerateReportDialog } from "@/features/reports/generate-report-dialog"
import { ReportsFeaturePreview } from "@/features/reports/reports-feature-preview"
import { formatExportLabel } from "@/lib/reports/export"
import { reportKindLabel } from "@/lib/reports/catalog"
import { relativeTime } from "@/lib/format"
import { useMockStore } from "@/hooks/use-mock-store"
import type { ReportFormat } from "@/mocks/types"

export function ReportsPage() {
  const { reports: items, actions } = useMockStore()

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8">
      <PageHeader
        title="Reports"
        description="Executive visibility into application risk — summaries, finding detail, and audit-ready exports for engineering, security, and compliance."
        actions={
          <GenerateReportDialog>
            <Button>Generate report</Button>
          </GenerateReportDialog>
        }
      />

      <ReportsFeaturePreview />

      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold tracking-tight">
          Generated reports
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((report) => (
            <Card
              key={report.id}
              size="sm"
              className="group relative flex flex-col transition-colors hover:border-primary/35 hover:bg-muted/15"
            >
              <Link
                to={`/reports/${report.id}`}
                className="absolute inset-0 z-0 rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                aria-label={`Open report: ${report.title}`}
              />
              <div className="pointer-events-none relative z-[1] flex flex-1 flex-col">
                <CardHeader>
                  <CardTitle className="flex items-start gap-2 text-base leading-snug transition-colors group-hover:text-primary">
                    <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <span>{report.title}</span>
                  </CardTitle>
                  <Badge variant="secondary" className="w-fit text-xs font-normal">
                    {reportKindLabel(report.kind)}
                  </Badge>
                </CardHeader>
                <CardContent className="flex-1 space-y-3 text-sm text-muted-foreground">
                  <p>{report.summary}</p>
                  <p className="font-mono text-xs">
                    {report.repositoriesIncluded} repos · {report.openFindings} open ·{" "}
                    {report.criticalCount} critical
                  </p>
                  <p className="text-xs">{relativeTime(report.createdAt)}</p>
                  <div className="flex flex-wrap gap-1">
                    {report.formats.map((format) => (
                      <Badge key={format} variant="outline" className="uppercase">
                        {format === "api" ? "JSON" : format}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </div>
              <CardFooter className="relative z-[1] flex flex-wrap gap-2">
                <ReportExportMenu
                  reportId={report.id}
                  formats={report.formats}
                  onExport={(format) => actions.exportReport(report.id, format)}
                />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function ReportExportMenu({
  reportId,
  formats,
  onExport,
}: {
  reportId: string
  formats: ReportFormat[]
  onExport: (format: ReportFormat) => void
}) {
  const pdfFirst = [...formats].sort((a, b) =>
    a === "pdf" ? -1 : b === "pdf" ? 1 : 0
  )
  const primary = pdfFirst[0] ?? "pdf"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="pointer-events-auto">
          <Download />
          Download
          <ChevronDown className="size-3.5 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {pdfFirst.map((format) => (
          <DropdownMenuItem
            key={`${reportId}-${format}`}
            onClick={() => onExport(format)}
          >
            {formatExportLabel(format)}
            {format === primary && format === "pdf" ? " · default" : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}