import { Link } from "react-router-dom"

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
import { dastDomains } from "@/mocks/pentest"
import { relativeTime } from "@/lib/format"

export function DastPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Attack surface", href: "/attack-surface" },
          { label: "DAST" },
        ]}
        title="Dynamic application security testing"
        description="Continuous scanning of live domains and APIs — including authenticated scans."
      />

      <Card className="p-5 text-sm text-muted-foreground">
        Track scan type, issue count, and last run per domain. Open a domain for finding-level
        output and remediation notes.
      </Card>

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Domain</TableHead>
              <TableHead>Scan type</TableHead>
              <TableHead>Issues</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Last scan</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {dastDomains.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-mono text-sm">{d.host}</TableCell>
                <TableCell className="capitalize">{d.scanType.replace("_", " ")}</TableCell>
                <TableCell>
                  <span className="font-medium text-primary">{d.issues}</span>
                </TableCell>
                <TableCell>
                  {d.progress < 100 ? (
                    <span className="text-sm text-muted-foreground">{d.progress}%</span>
                  ) : (
                    <Badge variant="outline">Complete</Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{relativeTime(d.lastScanAt)}</TableCell>
                <TableCell>
                  <Link to={`/dast/${d.id}`} className="text-sm text-primary hover:underline">
                    View findings
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}