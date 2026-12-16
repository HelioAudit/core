import { Link, Navigate, useParams } from "react-router-dom"

import { SeverityBadge } from "@/components/domain/severity-badge"
import { ReviewStateBadge } from "@/components/domain/review-state-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { findingTypeLabels, relativeTime } from "@/lib/format"
import { providerLabels } from "@/lib/provider-labels"
import { ScanDialog } from "@/components/actions/mock-action-dialogs"
import { useMockStore } from "@/hooks/use-mock-store"
import type { Repository } from "@/mocks/types"

export function RepositoryDetailPage() {
  const { repoId = "" } = useParams()
  const {
    getRepositoryById,
    getFindingsForRepository,
    getPullRequestsForRepository,
    getScansForRepository,
  } = useMockStore()
  const repo = getRepositoryById(repoId)

  if (!repo) {
    return <Navigate to="/repositories" replace />
  }

  const repoFindings = getFindingsForRepository(repo.id)
  const repoPrs = getPullRequestsForRepository(repo.id)
  const repoScans = getScansForRepository(repo.id)

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Repositories", href: "/repositories" },
          { label: repo.fullName },
        ]}
        title={repo.fullName}
        description={`${providerLabels[repo.provider]} · ${repo.defaultBranch} · score ${repo.securityScore}/100`}
        actions={
          <ScanDialog repoId={repo.id}>
            <Button>Scan branch</Button>
          </ScanDialog>
        }
      />

      <Tabs defaultValue="overview">
        <TabsList variant="line">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="findings">
            Findings ({repoFindings.length})
          </TabsTrigger>
          <TabsTrigger value="prs">Pull requests ({repoPrs.length})</TabsTrigger>
          <TabsTrigger value="scans">Scans ({repoScans.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <RepoOverview repo={repo} />
        </TabsContent>

        <TabsContent value="findings" className="mt-4">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Severity</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>File</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {repoFindings.map((finding) => (
                  <TableRow key={finding.id}>
                    <TableCell>
                      <SeverityBadge severity={finding.severity} />
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/findings/${finding.id}`}
                        className="font-medium hover:underline"
                      >
                        {finding.title}
                      </Link>
                      <p className="font-mono text-xs text-muted-foreground">
                        {finding.id} · {findingTypeLabels[finding.type]}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {finding.file}:{finding.line}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="prs" className="mt-4">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PR</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Review</TableHead>
                  <TableHead>Findings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {repoPrs.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-10 text-center text-sm text-muted-foreground"
                    >
                      No pull requests for this repository yet. Open PRs appear here
                      when the Git provider is connected.
                    </TableCell>
                  </TableRow>
                ) : null}
                {repoPrs.map((pr) => (
                  <TableRow key={pr.id}>
                    <TableCell>
                      <Link
                        to={`/pull-requests/${pr.id}`}
                        className="font-medium hover:underline"
                      >
                        #{pr.number} {pr.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {pr.author}
                    </TableCell>
                    <TableCell>
                      <ReviewStateBadge state={pr.reviewState} />
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {pr.findingCount}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="scans" className="mt-4">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scan</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Findings</TableHead>
                  <TableHead>When</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {repoScans.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-10 text-center text-sm text-muted-foreground"
                    >
                      No scans yet. Use{" "}
                      <span className="font-medium text-foreground">Scan branch</span>{" "}
                      to run a whole-branch security scan on this repository.
                    </TableCell>
                  </TableRow>
                ) : null}
                {repoScans.map((scan) => (
                  <TableRow key={scan.id}>
                    <TableCell>
                      <Link
                        to={`/scans/${scan.id}`}
                        className="font-mono text-sm hover:underline"
                      >
                        {scan.id}
                      </Link>
                      {scan.source === "live" ? (
                        <span className="ms-2 text-[10px] uppercase text-primary">
                          Live
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {scan.branch ?? repo.defaultBranch}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {scan.securityScore}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {scan.totalFindings}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {relativeTime(scan.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function RepoOverview({
  repo,
}: {
  repo: Repository
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">
            Security score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-mono text-3xl tabular-nums">{repo.securityScore}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">
            Open findings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-mono text-3xl tabular-nums">{repo.openFindings}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">
            Last scan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{relativeTime(repo.lastScannedAt)}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {repo.language ?? "Unknown language"} · {repo.defaultBranch}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}