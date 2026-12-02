import { Link, Navigate, useParams } from "react-router"

import { ReviewStateBadge } from "@/components/domain/review-state-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { relativeTime } from "@/lib/format"
import {
  getPullRequestById,
  getRepositoryById,
  getReviewCommentsForPullRequest,
} from "@/mocks"

export function PullRequestDetailPage() {
  const { prId = "" } = useParams()
  const pr = getPullRequestById(prId)

  if (!pr) {
    return <Navigate to="/pull-requests" replace />
  }

  const repo = getRepositoryById(pr.repositoryId)
  const comments = getReviewCommentsForPullRequest(pr.id)

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Pull requests", href: "/pull-requests" },
          { label: `#${pr.number}` },
        ]}
        title={pr.title}
        description={
          repo
            ? `${repo.fullName} · ${pr.branch} · by ${pr.author}`
            : `${pr.branch} · by ${pr.author}`
        }
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="capitalize">
          {pr.state}
        </Badge>
        <ReviewStateBadge state={pr.reviewState} />
        <span className="inline-flex h-5 items-center rounded-4xl border border-border px-2 font-mono text-xs text-muted-foreground">
          {pr.findingCount} findings
        </span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI review summary</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed text-muted-foreground">
          {pr.summary}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Comments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No comments yet.</p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-lg border border-border bg-muted/20 p-3"
              >
                <p className="text-sm">{comment.body}</p>
                <p className="mt-2 font-mono text-xs text-muted-foreground">
                  {comment.file
                    ? `${comment.file}${comment.line ? `:${comment.line}` : ""} · `
                    : ""}
                  {relativeTime(comment.createdAt)}
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {repo ? (
        <p className="text-sm text-muted-foreground">
          View{" "}
          <Link
            to={`/repositories/${repo.id}`}
            className="font-mono text-foreground underline-offset-4 hover:underline"
          >
            {repo.fullName}
          </Link>{" "}
          for repository findings and scans.
        </p>
      ) : null}
    </div>
  )
}