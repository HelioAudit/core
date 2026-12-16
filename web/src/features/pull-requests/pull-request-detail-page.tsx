import { Link, Navigate, useParams } from "react-router-dom"
import { Sparkles } from "lucide-react"

import { ReviewStateBadge } from "@/components/domain/review-state-badge"
import { SeverityBadge } from "@/components/domain/severity-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { relativeTime } from "@/lib/format"
import { useMockStore } from "@/hooks/use-mock-store"
import { toast } from "sonner"

export function PullRequestDetailPage() {
  const { prId = "" } = useParams()
  const { getPullRequestById, getRepositoryById, getReviewCommentsForPullRequest } =
    useMockStore()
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
          {comments.length || pr.findingCount} review comments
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
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>
            Inline comments ({comments.length})
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            File, code context, and fix prompts from Helio AI review
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No comments yet.</p>
          ) : (
            comments.map((comment) => (
              <article
                key={comment.id}
                className="space-y-3 rounded-lg border border-border/80 bg-card/80 p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {comment.severity ? (
                    <SeverityBadge severity={comment.severity} />
                  ) : null}
                  {comment.file ? (
                    <span className="font-mono text-xs text-foreground">
                      {comment.file}
                      {comment.line != null ? `:${comment.line}` : ""}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">General</span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    · {relativeTime(comment.createdAt)}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-foreground">{comment.body}</p>

                {comment.codeSnippet ? (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      Code context
                    </p>
                    <pre className="overflow-x-auto rounded-md border border-border/60 bg-muted/50 p-3 font-mono text-xs leading-relaxed text-foreground">
                      {comment.codeSnippet}
                    </pre>
                  </div>
                ) : null}

                {comment.fixPrompt ? (
                  <div className="space-y-2 rounded-md border border-primary/20 bg-primary/5 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
                        <Sparkles className="size-3.5" />
                        Suggested fix prompt
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => {
                          void navigator.clipboard.writeText(comment.fixPrompt ?? "")
                          toast.success("Fix prompt copied")
                        }}
                      >
                        Copy prompt
                      </Button>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {comment.fixPrompt}
                    </p>
                  </div>
                ) : null}
              </article>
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