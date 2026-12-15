import {
  SCANNER_AUTH_HEADER,
  SCANNER_SCAN_STREAM_PATH,
} from "@/lib/scanner/constants"

const DEFAULT_API_URL = "https://api.helioaudit.dev"

export function isScannerConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SCANNER_API_TOKEN?.trim())
}

export function getScannerApiUrl(): string {
  const url =
    import.meta.env.VITE_SCANNER_API_URL?.trim() || DEFAULT_API_URL
  return url.replace(/\/$/, "")
}

export function getScannerApiToken(): string {
  const token = import.meta.env.VITE_SCANNER_API_TOKEN?.trim()
  if (!token) {
    throw new Error(
      "Set VITE_SCANNER_API_TOKEN in core/web-new/.env (same token as the landing page quick test)."
    )
  }
  return token
}

export function getScannerAuthHeaders(): Record<string, string> {
  return {
    [SCANNER_AUTH_HEADER]: `Bearer ${getScannerApiToken()}`,
  }
}

export function getScannerStreamUrl(): string {
  return `${getScannerApiUrl()}${SCANNER_SCAN_STREAM_PATH}`
}