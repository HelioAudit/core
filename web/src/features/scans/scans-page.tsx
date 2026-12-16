import { Link } from "react-router-dom"

import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { ScanDialog } from "@/components/actions/mock-action-dialogs"
import { useMockStore } from "@/hooks/use-mock-store"

export function ScansPage() {
  const { scans: rows } = useMockStore()

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Scans"
        description="Historical branch scans and on-demand security runs."
        actions={
          <ScanDialog>
            <Button>New scan</Button>
          </ScanDialog>
        }
      />

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Repository</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Findings</TableHead>
              <TableHead>Files</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>When</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((scan) => (
              <TableRow key={scan.id}>
                <TableCell>
                  <Link
                    to={`/scans/${scan.id}`}
                    className="font-mono text-sm hover:underline"
                  >
                    {scan.repositoryLabel}
                  </Link>
                  <p className="font-mono text-xs text-muted-foreground">
                    {scan.id}
                  </p>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="capitalize">
                    {scan.status}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono tabular-nums">
                  {scan.securityScore}
                </TableCell>
                <TableCell className="font-mono tabular-nums">
                  {scan.totalFindings}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {scan.filesScanned}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {scan.scanDurationSeconds}s
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {relativeTime(scan.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}