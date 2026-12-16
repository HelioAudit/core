import { Link, Navigate, useParams } from "react-router-dom"

import { PageHeader } from "@/components/layout/page-header"
import { SeverityBadge } from "@/components/domain/severity-badge"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getDastDomainById, getDastFindingsForDomain } from "@/mocks"
import { relativeTime } from "@/lib/format"

export function DastDetailPage() {
  const { domainId = "" } = useParams()
  const domain = getDastDomainById(domainId)
  const findings = getDastFindingsForDomain(domainId)

  if (!domain) {
    return <Navigate to="/dast" replace />
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Attack surface", href: "/attack-surface" },
          { label: "DAST", href: "/dast" },
          { label: domain.host },
        ]}
        title={domain.host}
        description={`${domain.scanType.replace("_", " ")} scan · ${domain.issues} issues · last run ${relativeTime(domain.lastScanAt)}`}
      />

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Finding</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Path</TableHead>
              <TableHead>Category</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {findings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                  No findings for this domain yet. Scans in progress may appear when complete.
                </TableCell>
              </TableRow>
            ) : null}
            {findings.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="font-medium">
                  <Link
                    to={`/dast/${domainId}/findings/${f.id}`}
                    className="text-primary hover:underline"
                  >
                    {f.title}
                  </Link>
                </TableCell>
                <TableCell>
                  <SeverityBadge severity={f.severity} />
                </TableCell>
                <TableCell className="font-mono text-sm">{f.path}</TableCell>
                <TableCell>{f.category}</TableCell>
                <TableCell>
                  <Link
                    to={`/dast/${domainId}/findings/${f.id}`}
                    className="text-sm text-primary hover:underline"
                  >
                    View finding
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