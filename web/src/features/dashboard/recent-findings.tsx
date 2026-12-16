import { Link } from "react-router-dom"

import { SeverityBadge } from "@/components/domain/severity-badge"
import { StatusBadge } from "@/components/domain/status-badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { findingTypeLabels, relativeTime } from "@/lib/format"
import { useMockStore } from "@/hooks/use-mock-store"

export function RecentFindings() {
  const { getRecentFindings, getRepositoryById } = useMockStore()
  const rows = getRecentFindings(6)

  return (
    <Card className="helio-card-lift min-w-0 bg-card/90 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Recent findings</CardTitle>
        <CardDescription>
          Latest issues across repositories.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="ps-6">Severity</TableHead>
              <TableHead>Finding</TableHead>
              <TableHead>Repository</TableHead>
              <TableHead>File</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pe-6">Opened</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((finding) => {
              const repo = getRepositoryById(finding.repositoryId)

              return (
                <TableRow key={finding.id} className="cursor-pointer">
                  <TableCell className="ps-6">
                    <SeverityBadge severity={finding.severity} />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-0.5">
                      <Link
                        to={`/findings/${finding.id}`}
                        className="font-medium hover:underline"
                      >
                        {finding.title}
                      </Link>
                      <span className="font-mono text-xs text-muted-foreground">
                        {finding.id} · {findingTypeLabels[finding.type]}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {repo?.fullName ?? finding.repositoryId}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {finding.file}:{finding.line}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={finding.status} />
                  </TableCell>
                  <TableCell className="pe-6 text-xs text-muted-foreground">
                    {relativeTime(finding.createdAt)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
