import { useMemo, useState } from "react"
import { FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useMockStore } from "@/hooks/use-mock-store"
import {
  REPORT_EXPORT_FORMATS,
  REPORT_KINDS,
  type ReportKindDefinition,
} from "@/lib/reports/catalog"
import { formatExportLabel } from "@/lib/reports/export"
import type { ReportFormat, ReportKind } from "@/mocks/types"

type TriggerProps = { children: React.ReactNode }

export function GenerateReportDialog({ children }: TriggerProps) {
  const { actions } = useMockStore()
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<ReportKind>("executive")
  const [formats, setFormats] = useState<ReportFormat[]>(() => [
    ...REPORT_KINDS[0].defaultFormats,
  ])
  const [submitting, setSubmitting] = useState(false)

  const definition = useMemo(
    () => REPORT_KINDS.find((item) => item.kind === kind) ?? REPORT_KINDS[0],
    [kind]
  )

  const toggleFormat = (format: ReportFormat) => {
    setFormats((current) => {
      if (current.includes(format)) {
        const next = current.filter((f) => f !== format)
        return next.length ? next : [format]
      }
      return [...current, format]
    })
  }

  const onKindChange = (next: ReportKind) => {
    setKind(next)
    const def = REPORT_KINDS.find((item) => item.kind === next)
    if (def) setFormats([...def.defaultFormats])
  }

  const onGenerate = async () => {
    setSubmitting(true)
    try {
      await actions.generateReport(kind, formats)
      setOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="size-5 text-muted-foreground" />
            Generate security report
          </DialogTitle>
          <DialogDescription>
            Choose a report type aligned with executive, operational, and
            compliance workflows — export PDF, CSV, or JSON (API).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-2">
            <Label htmlFor="report-kind">Report type</Label>
            <Select value={kind} onValueChange={(v) => onKindChange(v as ReportKind)}>
              <SelectTrigger id="report-kind" className="w-full">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {REPORT_KINDS.map((item) => (
                  <SelectItem key={item.kind} value={item.kind}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {definition.description}
            </p>
          </div>

          <IncludesList definition={definition} />

          <div className="space-y-2">
            <Label>Export formats</Label>
            <div className="flex flex-wrap gap-2">
              {REPORT_EXPORT_FORMATS.map((format) => {
                const active = formats.includes(format)
                return (
                  <Button
                    key={format}
                    type="button"
                    size="sm"
                    variant={active ? "default" : "outline"}
                    className="uppercase"
                    onClick={() => toggleFormat(format)}
                  >
                    {formatExportLabel(format)}
                  </Button>
                )
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              PDF downloads immediately; CSV and JSON include findings and SBOM
              rows when applicable.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button disabled={submitting} onClick={onGenerate}>
            {submitting ? "Generating…" : "Generate report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function IncludesList({ definition }: { definition: ReportKindDefinition }) {
  return (
    <div className="rounded-lg border border-border/80 bg-muted/30 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Includes
      </p>
      <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm text-foreground/90">
        {definition.includes.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  )
}