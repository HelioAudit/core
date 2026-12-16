import { Link } from "react-router-dom"

import { ReviewStateBadge } from "@/components/domain/review-state-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { relativeTime } from "@/lib/format"
import { getPullRequests, getRepositoryById } from "@/mocks"

export function PullRequestsPage() {
  const rows = getPullRequests()

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Pull requests"
        description="AI code review status across connected repositories"
      />

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pull request</TableHead>
              <TableHead>Repository</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Review</TableHead>
              <TableHead>Findings</TableHead>
              <TableHead>Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((pr) => {
              const repo = getRepositoryById(pr.repositoryId)
              return (
                <TableRow key={pr.id}>
                  <TableCell>
                    <Link
                      to={`/pull-requests/${pr.id}`}
                      className="font-medium hover:underline"
                    >
                      #{pr.number} {pr.title}
                    </Link>
                    <p className="font-mono text-xs text-muted-foreground">
                      {pr.branch}
                    </p>
                  </TableCell>
                  <TableCell>
                    {repo ? (
                      <Link
                        to={`/repositories/${repo.id}`}
                        className="font-mono text-xs text-muted-foreground hover:text-foreground hover:underline"
                      >
                        {repo.fullName}
                      </Link>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {pr.author}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {pr.state}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <ReviewStateBadge state={pr.reviewState} />
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {pr.findingCount}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {relativeTime(pr.updatedAt)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}