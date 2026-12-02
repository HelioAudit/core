import type { Severity } from "@/mocks/types"

import { SCAN_STATUS } from "@/lib/scanner/constants"

export interface ScanProgressEvent {
  step: string
  progress: number
}

export interface LiveApiFinding {
  id: string
  type: string
  severity: Severity
  title: string
  file: string
  line: number
  description: string
  recommendation: string
  confidence: string
}

export interface FindingsSummary {
  critical: number
  high: number
  medium: number
  low: number
}

export interface ScannerReportPayload {
  name: string
  status: string
  durationMs: number
  findingsCount: number
  message: string
}

export interface ScanCompletedResponse {
  repository: string
  status: typeof SCAN_STATUS.COMPLETED
  filesScanned: number
  dependenciesScanned: number
  scanDurationSeconds: number
  scanners: ScannerReportPayload[]
  findingsSummary: FindingsSummary
  totalFindings: number
  findingsPreviewLimit: number
  findings: LiveApiFinding[]
}

export interface ScanErrorResponse {
  repository: string
  status:
    | typeof SCAN_STATUS.ERROR
    | typeof SCAN_STATUS.NOT_FOUND
    | typeof SCAN_STATUS.PRIVATE_REPO
  message: string
}

export type ScanResponse = ScanCompletedResponse | ScanErrorResponse