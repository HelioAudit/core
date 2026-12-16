import {
  SCAN_DEFAULT_ERROR_MESSAGE,
  SCAN_STATUS,
  type ScannerScanStatus,
} from "@/lib/scanner/constants"
import type { ScanErrorResponse } from "@/lib/scanner/types"

const INTERNAL_ERROR_MARKERS = [
  "github_token",
  "rate limit exceeded. set",
  "quick-setup",
  "scanner api",
  "scanner request",
  "unauthorized: invalid",
] as const

type ScanErrorKind =
  | "rateLimit"
  | "notFound"
  | "privateRepo"
  | "tooLarge"
  | "invalidUrl"
  | "accessDenied"

const ERROR_MESSAGES: Record<ScanErrorKind, string> = {
  rateLimit:
    "We're temporarily unable to reach GitHub. Please wait a few minutes and try again.",
  notFound:
    "We couldn't find that repository. Please check the URL and try again.",
  privateRepo:
    "This repository is private. Connect your GitHub account or contact us for a full scan.",
  tooLarge:
    "This repository is too large for a quick scan. Contact us for enterprise scanning.",
  invalidUrl:
    "That doesn't look like a valid GitHub repository URL. Use https://github.com/owner/repo",
  accessDenied:
    "We couldn't access this repository. Make sure it exists and is public.",
}

function containsInternalDetail(message: string): boolean {
  const lower = message.toLowerCase()
  return INTERNAL_ERROR_MARKERS.some((marker) => lower.includes(marker))
}

function classifyWithoutMessage(status?: ScannerScanStatus | string): ScanErrorKind | null {
  if (status === SCAN_STATUS.NOT_FOUND) return "notFound"
  if (status === SCAN_STATUS.PRIVATE_REPO) return "privateRepo"
  return null
}

function classifyByMessage(message: string): ScanErrorKind | null {
  const lower = message.toLowerCase()

  if (lower.includes("rate limit")) return "rateLimit"
  if (lower.includes("exceeds maximum size") || lower.includes("too large")) {
    return "tooLarge"
  }
  if (
    lower.includes("invalid github") ||
    (lower.includes("invalid") && lower.includes("url"))
  ) {
    return "invalidUrl"
  }
  if (lower.includes("not found")) return "notFound"
  if (lower.includes("private")) return "privateRepo"
  if (lower.includes("denied") || lower.includes("forbidden")) return "accessDenied"
  return null
}

/**
 * User-facing message from a non-complete scan API payload (SSE `error` event).
 */
export function scanResponseErrorMessage(response: ScanErrorResponse): string {
  const message = response.message?.trim() ?? ""
  const repository = response.repository?.trim()

  if (message && !containsInternalDetail(message)) {
    if (repository && repository !== "undefined" && !message.includes(repository)) {
      return `${repository} — ${message}`
    }
    return message
  }

  const byStatus = classifyWithoutMessage(response.status)
  if (byStatus) return ERROR_MESSAGES[byStatus]

  const byText = classifyByMessage(message)
  if (byText) return ERROR_MESSAGES[byText]

  return message || SCAN_DEFAULT_ERROR_MESSAGE
}

export class ScanApiError extends Error {
  readonly response: ScanErrorResponse

  constructor(response: ScanErrorResponse) {
    super(scanResponseErrorMessage(response))
    this.name = "ScanApiError"
    this.response = response
  }
}

export function formatScanErrorMessage(
  message: string,
  status?: ScannerScanStatus | string
): string {
  return scanResponseErrorMessage({
    repository: "",
    status:
      status === SCAN_STATUS.NOT_FOUND
        ? SCAN_STATUS.NOT_FOUND
        : status === SCAN_STATUS.PRIVATE_REPO
          ? SCAN_STATUS.PRIVATE_REPO
          : SCAN_STATUS.ERROR,
    message,
  })
}

export function isScanErrorResponse(
  value: unknown
): value is ScanErrorResponse {
  if (!value || typeof value !== "object") return false
  const record = value as Record<string, unknown>
  if (typeof record.message !== "string") return false
  if (typeof record.status !== "string") return false
  return record.status !== SCAN_STATUS.COMPLETED
}