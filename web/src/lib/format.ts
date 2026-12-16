import { formatDistanceToNow } from "date-fns"

import type { FindingType, Severity } from "@/mocks/types"

export const severityLabels: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
}

export const findingTypeLabels: Record<FindingType, string> = {
  hardcoded_secret: "Secret",
  vulnerable_dependency: "Dependency",
  command_injection: "Injection",
  sql_injection: "Injection",
  xss: "XSS",
  ssrf: "SSRF",
  path_traversal: "Path traversal",
  security_misconfiguration: "Misconfig",
  sensitive_data_exposure: "Data exposure",
  authentication_issue: "AuthN",
  authorization_issue: "AuthZ",
}

export function relativeTime(iso: string) {
  return formatDistanceToNow(new Date(iso), { addSuffix: true })
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}
