export const SCANNER_SCAN_STREAM_PATH = "/api/repository/scan/stream"

export const SCANNER_AUTH_HEADER = "Authorization"

export const SCAN_STATUS = {
  COMPLETED: "completed",
  ERROR: "error",
  NOT_FOUND: "not_found",
  PRIVATE_REPO: "private_repo",
} as const

export type ScannerScanStatus =
  (typeof SCAN_STATUS)[keyof typeof SCAN_STATUS]

export const SCAN_DEFAULT_ERROR_MESSAGE =
  "We couldn't complete the scan. Please check the repository URL and try again."