import { format } from "date-fns"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"

import { reportKindLabel } from "@/lib/reports/catalog"
import {
  buildReportOverview,
  findingsForReportPreview,
  sbomPreviewRows,
  summarySectionTitle,
  type ReportDisplayContext,
} from "@/lib/reports/display"
import type { Finding, SecurityReport, Severity } from "@/mocks/types"

const MARGIN = 48
const PAGE_WIDTH = 612
const PAGE_HEIGHT = 792
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2
const FOOTER_Y = PAGE_HEIGHT - 36

const PALETTE = {
  ink: [15, 23, 42] as const,
  muted: [100, 116, 139] as const,
  header: [30, 41, 59] as const,
  accent: [234, 88, 12] as const,
  surface: [248, 250, 252] as const,
  border: [226, 232, 240] as const,
}

const SEV_FILL: Record<Severity, readonly [number, number, number]> = {
  critical: [254, 226, 226],
  high: [255, 237, 213],
  medium: [254, 249, 195],
  low: [241, 245, 249],
}

const SEV_TEXT: Record<Severity, readonly [number, number, number]> = {
  critical: [185, 28, 28],
  high: [194, 65, 12],
  medium: [161, 98, 7],
  low: [71, 85, 105],
}

type PdfLayoutState = { doc: jsPDF; y: number }

function newDoc(): jsPDF {
  return new jsPDF({ unit: "pt", format: "letter", compress: true })
}

function ensureSpace(state: PdfLayoutState, needed: number) {
  if (state.y + needed <= FOOTER_Y - 8) return
  state.doc.addPage()
  drawPageHeader(state.doc, false)
  state.y = 88
}

function setInk(doc: jsPDF, muted = false) {
  const c = muted ? PALETTE.muted : PALETTE.ink
  doc.setTextColor(c[0], c[1], c[2])
}

function drawBrandHeader(doc: jsPDF) {
  doc.setFillColor(PALETTE.header[0], PALETTE.header[1], PALETTE.header[2])
  doc.rect(0, 0, PAGE_WIDTH, 56, "F")
  doc.setFillColor(PALETTE.accent[0], PALETTE.accent[1], PALETTE.accent[2])
  doc.rect(0, 54, PAGE_WIDTH, 2, "F")

  doc.setFont("helvetica", "bold")
  doc.setFontSize(13)
  doc.setTextColor(255, 255, 255)
  doc.text("HelioAudit", MARGIN, 34)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(203, 213, 225)
  doc.text("Security report", PAGE_WIDTH - MARGIN, 34, { align: "right" })
}

function drawPageHeader(doc: jsPDF, full: boolean) {
  if (full) {
    drawBrandHeader(doc)
    return
  }
  doc.setDrawColor(PALETTE.border[0], PALETTE.border[1], PALETTE.border[2])
  doc.setLineWidth(0.5)
  doc.line(MARGIN, 64, PAGE_WIDTH - MARGIN, 64)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(9)
  setInk(doc)
  doc.text("HelioAudit", MARGIN, 52)
}

function sectionHeading(state: PdfLayoutState, title: string) {
  ensureSpace(state, 28)
  state.doc.setFont("helvetica", "bold")
  state.doc.setFontSize(12)
  setInk(state.doc)
  state.doc.text(title, MARGIN, state.y)
  state.y += 6
  state.doc.setDrawColor(PALETTE.accent[0], PALETTE.accent[1], PALETTE.accent[2])
  state.doc.setLineWidth(1.2)
  state.doc.line(MARGIN, state.y, MARGIN + 72, state.y)
  state.y += 18
}

function bodyParagraph(state: PdfLayoutState, text: string, fontSize = 10) {
  state.doc.setFont("helvetica", "normal")
  state.doc.setFontSize(fontSize)
  setInk(state.doc)
  const lines = state.doc.splitTextToSize(text, CONTENT_WIDTH) as string[]
  const lineHeight = fontSize * 1.45
  for (const line of lines) {
    ensureSpace(state, lineHeight)
    state.doc.text(line, MARGIN, state.y)
    state.y += lineHeight
  }
  state.y += 6
}

function bulletList(state: PdfLayoutState, items: string[]) {
  state.doc.setFont("helvetica", "normal")
  state.doc.setFontSize(10)
  setInk(state.doc)
  for (const item of items) {
    const prefixed = `•  ${item}`
    const lines = state.doc.splitTextToSize(prefixed, CONTENT_WIDTH - 8) as string[]
    for (let i = 0; i < lines.length; i++) {
      ensureSpace(state, 15)
      state.doc.text(lines[i]!, MARGIN + (i === 0 ? 0 : 14), state.y)
      state.y += 14
    }
    state.y += 2
  }
  state.y += 4
}

function drawMetricStrip(
  state: PdfLayoutState,
  metrics: { label: string; value: string }[]
) {
  ensureSpace(state, 52)
  const colWidth = CONTENT_WIDTH / metrics.length
  const top = state.y

  metrics.forEach((metric, index) => {
    const x = MARGIN + index * colWidth
    state.doc.setFillColor(PALETTE.surface[0], PALETTE.surface[1], PALETTE.surface[2])
    state.doc.roundedRect(x + 4, top, colWidth - 8, 44, 4, 4, "F")
    state.doc.setDrawColor(PALETTE.border[0], PALETTE.border[1], PALETTE.border[2])
    state.doc.roundedRect(x + 4, top, colWidth - 8, 44, 4, 4, "S")

    state.doc.setFont("helvetica", "normal")
    state.doc.setFontSize(8)
    setInk(state.doc, true)
    state.doc.text(metric.label.toUpperCase(), x + 14, top + 16)

    state.doc.setFont("helvetica", "bold")
    state.doc.setFontSize(16)
    setInk(state.doc)
    state.doc.text(metric.value, x + 14, top + 34)
  })

  state.y = top + 56
}

function drawFooters(doc: jsPDF, reportId: string) {
  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.setDrawColor(PALETTE.border[0], PALETTE.border[1], PALETTE.border[2])
    doc.setLineWidth(0.5)
    doc.line(MARGIN, FOOTER_Y - 12, PAGE_WIDTH - MARGIN, FOOTER_Y - 12)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    setInk(doc, true)
    doc.text(
      `Confidential · ${reportId}`,
      MARGIN,
      FOOTER_Y
    )
    doc.text(
      `Page ${page} of ${pages}`,
      PAGE_WIDTH - MARGIN,
      FOOTER_Y,
      { align: "right" }
    )
  }
}

function findingsBody(findings: Finding[], detailed: boolean) {
  if (detailed) {
    return findings.map((f) => [
      f.id,
      f.severity.toUpperCase(),
      f.title,
      f.file,
      String(f.line),
      f.status,
    ])
  }
  return findings.map((f) => [
    f.id,
    f.severity.toUpperCase(),
    f.title,
    `${f.file}:${f.line}`,
    f.status,
  ])
}

function renderFindingsTable(
  state: PdfLayoutState,
  findings: Finding[],
  detailed: boolean
) {
  const head = detailed
    ? [["ID", "Severity", "Title", "File", "Line", "Status"]]
    : [["ID", "Severity", "Title", "Location", "Status"]]

  autoTable(state.doc, {
    startY: state.y,
    margin: { left: MARGIN, right: MARGIN },
    head,
    body: findingsBody(findings, detailed),
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 4,
      textColor: [...PALETTE.ink],
      lineColor: [...PALETTE.border],
      lineWidth: 0.25,
    },
    headStyles: {
      fillColor: [...PALETTE.header],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: [...PALETTE.surface],
    },
    columnStyles: detailed
      ? {
          0: { cellWidth: 52, font: "courier" },
          1: { cellWidth: 56 },
          2: { cellWidth: "auto" },
          3: { cellWidth: 100 },
          4: { cellWidth: 32, halign: "right" },
          5: { cellWidth: 44 },
        }
      : {
          0: { cellWidth: 52, font: "courier" },
          1: { cellWidth: 56 },
          2: { cellWidth: "auto" },
          3: { cellWidth: 120 },
          4: { cellWidth: 44 },
        },
    didParseCell(data) {
      if (data.section !== "body" || data.column.index !== 1) return
      const sev = String(data.cell.raw).toLowerCase() as Severity
      if (!SEV_FILL[sev]) return
      const fill = SEV_FILL[sev]
      const text = SEV_TEXT[sev]
      data.cell.styles.fillColor = [...fill]
      data.cell.styles.textColor = [...text]
      data.cell.styles.fontStyle = "bold"
    },
  })

  state.y = (state.doc as jsPDF & { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY
    ? (state.doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
        .finalY + 14
    : state.y + 14
}

function renderFindingDetails(state: PdfLayoutState, findings: Finding[]) {
  const top = findings.slice(0, 6)
  for (const finding of top) {
    sectionHeading(
      state,
      `${finding.id} · ${finding.severity.toUpperCase()}`
    )
    state.doc.setFont("helvetica", "bold")
    state.doc.setFontSize(11)
    setInk(state.doc)
    ensureSpace(state, 20)
    state.doc.text(finding.title, MARGIN, state.y)
    state.y += 16

    state.doc.setFont("courier", "normal")
    state.doc.setFontSize(9)
    setInk(state.doc, true)
    ensureSpace(state, 14)
    state.doc.text(`${finding.file}:${finding.line} · status: ${finding.status}`, MARGIN, state.y)
    state.y += 16

    bodyParagraph(state, `Description: ${finding.description}`)
    bodyParagraph(state, `Recommendation: ${finding.recommendation}`)
    state.y += 4
  }
}

function renderSbomTable(
  state: PdfLayoutState,
  context: ReportDisplayContext,
  limit: number
) {
  const rows = sbomPreviewRows(context.sbomComponents, limit)
  autoTable(state.doc, {
    startY: state.y,
    margin: { left: MARGIN, right: MARGIN },
    head: [["Package", "Version", "License", "Ecosystem", "Vulns"]],
    body: rows.map((r) => [
      r.name,
      r.version,
      r.license,
      r.ecosystem,
      String(r.vulnerabilityCount),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 4,
      textColor: [...PALETTE.ink],
    },
    headStyles: {
      fillColor: [...PALETTE.header],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [...PALETTE.surface] },
  })

  state.y = (state.doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
    .finalY + 14
}

export function buildReportPdfBlob(
  report: SecurityReport,
  context: ReportDisplayContext
): Blob {
  const doc = newDoc()
  const kind = report.kind ?? "executive"
  const generatedLabel = format(new Date(report.createdAt), "PPP p")
  const state: PdfLayoutState = { doc, y: 76 }

  drawBrandHeader(doc)

  doc.setFont("helvetica", "bold")
  doc.setFontSize(20)
  setInk(doc)
  doc.text(report.title, MARGIN, state.y)
  state.y += 26

  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  setInk(doc, true)
  const meta = [
    context.workspaceName,
    reportKindLabel(kind),
    `Generated ${generatedLabel}`,
    `Report ID ${report.id}`,
  ].join("  ·  ")
  const metaLines = doc.splitTextToSize(meta, CONTENT_WIDTH) as string[]
  metaLines.forEach((line) => {
    doc.text(line, MARGIN, state.y)
    state.y += 13
  })
  state.y += 10

  drawMetricStrip(state, [
    { label: "Security score", value: `${context.securityScore}` },
    { label: "Repositories", value: String(report.repositoriesIncluded) },
    { label: "Open findings", value: String(report.openFindings) },
    { label: "Critical", value: String(report.criticalCount) },
  ])

  sectionHeading(state, summarySectionTitle(kind))
  bodyParagraph(state, buildReportOverview(report, context))

  sectionHeading(state, "Severity distribution")
  const sevRows = (["critical", "high", "medium", "low"] as Severity[])
    .filter((s) => context.severitySummary[s] > 0)
    .map((s) => `${s.charAt(0).toUpperCase() + s.slice(1)}: ${context.severitySummary[s]}`)
  if (sevRows.length) {
    bulletList(state, sevRows)
  } else {
    bodyParagraph(state, "No open findings in the workspace at export time.")
  }

  sectionHeading(state, "Key points")
  bulletList(state, report.narrative)

  const showFindings =
    kind === "executive" ||
    kind === "finding_detail" ||
    kind === "weekly_digest"

  if (showFindings) {
    const limit = kind === "finding_detail" ? 24 : 16
    const findings = findingsForReportPreview(context.openFindings, limit)
    sectionHeading(
      state,
      kind === "finding_detail" ? "Findings in this export" : "Priority findings"
    )
    renderFindingsTable(state, findings, kind === "finding_detail")
    if (kind === "finding_detail") {
      sectionHeading(state, "Finding detail")
      renderFindingDetails(state, findings)
    }
  }

  if (kind === "compliance_sbom") {
    sectionHeading(state, "SBOM inventory (sample)")
    bodyParagraph(
      state,
      `${context.sbomComponents.length} components tracked across connected repositories. Full inventory available via CSV and API export.`
    )
    renderSbomTable(state, context, 20)
  }

  drawFooters(doc, report.id)

  return doc.output("blob")
}