import type { ReviewComment, Severity } from "@/mocks/types"

export type ReviewCommentSeed = {
  file: string
  line: number
  severity: Severity
  body: string
  codeSnippet: string
  fixPrompt: string
}

export function buildReviewThread(
  pullRequestId: string,
  idPrefix: string,
  baseTimeIso: string,
  items: ReviewCommentSeed[]
): ReviewComment[] {
  const base = new Date(baseTimeIso).getTime()
  return items.map((item, index) => ({
    id: `cmt_${idPrefix}_${String(index + 1).padStart(2, "0")}`,
    pullRequestId,
    file: item.file,
    line: item.line,
    severity: item.severity,
    body: item.body,
    codeSnippet: item.codeSnippet,
    fixPrompt: item.fixPrompt,
    createdAt: new Date(base + index * 25_000).toISOString(),
  }))
}