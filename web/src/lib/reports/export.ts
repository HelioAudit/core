import type { ReportDisplayContext } from "@/lib/reports/display"
import type { ReportFormat, SecurityReport } from "@/mocks/types"

export type ReportExportContext = ReportDisplayContext

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.rel = "noopener"
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function sanitizeFilename(segment: string) {
  return segment.replace(/[^\w.-]+/g, "_").slice(0, 80)
}

function escapeCsv(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

function buildCsvBlob(report: SecurityReport, context: ReportExportContext): Blob {
  const rows: string[][] = [
    ["report_id", "report_title", "workspace", "generated_at"],
    [report.id, report.title, context.workspaceName, report.createdAt],
    [],
    ["finding_id", "title", "severity", "status", "repository_id", "file", "line"],
  ]

  const reportKind = report.kind ?? "executive"
  const findings =
    reportKind === "compliance_sbom"
      ? context.openFindings.filter((f) => f.severity !== "low").slice(0, 100)
      : context.openFindings

  findings.forEach((f) => {
    rows.push([
      f.id,
      f.title,
      f.severity,
      f.status,
      f.repositoryId,
      f.file,
      String(f.line),
    ])
  })

  if (reportKind === "compliance_sbom") {
    rows.push([])
    rows.push(["component", "version", "license", "ecosystem", "vulnerabilities"])
    context.sbomComponents.forEach((c) => {
      rows.push([
        c.name,
        c.version,
        c.license,
        c.ecosystem,
        String(c.vulnerabilityCount),
      ])
    })
  }

  const text = rows
    .map((row) => (row.length ? row.map(escapeCsv).join(",") : ""))
    .join("\n")

  return new Blob([text], { type: "text/csv;charset=utf-8" })
}

function buildApiJsonBlob(report: SecurityReport, context: ReportExportContext) {
  const payload = {
    report,
    workspace: context.workspaceName,
    exportedAt: new Date().toISOString(),
    findings: context.openFindings.map((f) => ({
      id: f.id,
      title: f.title,
      severity: f.severity,
      status: f.status,
      repositoryId: f.repositoryId,
      file: f.file,
      line: f.line,
      description: f.description,
      recommendation: f.recommendation,
    })),
    sbom:
      (report.kind ?? "executive") === "compliance_sbom"
        ? context.sbomComponents.map((c) => ({
            name: c.name,
            version: c.version,
            license: c.license,
            ecosystem: c.ecosystem,
            vulnerabilityCount: c.vulnerabilityCount,
          }))
        : undefined,
  }

  return new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  })
}

export async function downloadSecurityReport(
  report: SecurityReport,
  format: ReportFormat,
  context: ReportExportContext
) {
  const base = sanitizeFilename(report.id)

  switch (format) {
    case "pdf": {
      const { buildReportPdfBlob } = await import("@/lib/reports/pdf-export")
      triggerDownload(buildReportPdfBlob(report, context), `${base}.pdf`)
      return
    }
    case "csv":
      triggerDownload(buildCsvBlob(report, context), `${base}.csv`)
      return
    case "api":
      triggerDownload(buildApiJsonBlob(report, context), `${base}.json`)
      return
    default:
      throw new Error(`Unsupported format: ${format}`)
  }
}

export function formatExportLabel(format: ReportFormat) {
  return format === "api" ? "JSON (API)" : format.toUpperCase()
}