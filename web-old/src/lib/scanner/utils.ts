import { SCAN_STATUS } from "@/lib/scanner/constants"
import type {
  FindingsSummary,
  ScanCompletedResponse,
  ScanResponse,
} from "@/lib/scanner/types"

/** `owner/repo` without host or protocol (fixes legacy `github.com/owner/repo`). */
export function normalizeRepositoryFullName(fullName: string): string {
  let slug = fullName.trim().replace(/\.git$/i, "")
  slug = slug.replace(/^https?:\/\//i, "")
  slug = slug.replace(/^(www\.)?github\.com\//i, "")
  slug = slug.replace(/^(www\.)?gitlab\.com\//i, "")
  slug = slug.replace(/^bitbucket\.org\//i, "")
  slug = slug.replace(/^dev\.azure\.com\/[^/]+\/_git\//i, "")
  return slug.replace(/^\/+/, "")
}

export function parseGithubRepoUrl(repoUrl: string): string {
  try {
    const url = new URL(repoUrl.replace(/\.git$/i, ""))
    const host = url.hostname.replace(/^www\./i, "")
    if (host === "github.com") {
      const parts = url.pathname.split("/").filter(Boolean)
      if (parts.length >= 2) return `${parts[0]}/${parts[1]}`
    }
  } catch {
    // ignore
  }
  return normalizeRepositoryFullName(repoUrl)
}

/** Canonical public GitHub URL for Quick Test (`https://github.com/owner/repo`). */
export function normalizeGithubScanUrl(repoUrl: string): string {
  const trimmed = repoUrl.trim()
  if (!trimmed) return trimmed

  try {
    const url = new URL(trimmed.replace(/\.git$/i, ""))
    const host = url.hostname.replace(/^www\./i, "")
    if (host === "github.com") {
      const parts = url.pathname.split("/").filter(Boolean)
      if (parts.length >= 2) {
        return `https://github.com/${parts[0]}/${parts[1]}`
      }
    }
  } catch {
    // fall through — treat as owner/repo slug
  }

  const slug = normalizeRepositoryFullName(trimmed)
  if (slug.includes("/")) {
    return `https://github.com/${slug}`
  }

  return trimmed
}

export function repoUrlFromFullName(fullName: string) {
  return normalizeGithubScanUrl(fullName)
}

export function cleanRepoFilePath(file: string): string {
  const repoMatch = file.match(/\/repo\/(.+)$/)
  if (repoMatch) return repoMatch[1]
  return file.replace(/^\/tmp\/[^/]+\/repo\//, "")
}

export function computeSecurityScore(summary: FindingsSummary): number {
  const penalty =
    summary.critical * 4 +
    summary.high * 1.5 +
    summary.medium * 0.8 +
    summary.low * 0.3
  return Math.max(5, Math.min(100, Math.round(100 - penalty)))
}

export function isScanCompleted(
  response: ScanResponse
): response is ScanCompletedResponse {
  return response.status === SCAN_STATUS.COMPLETED
}