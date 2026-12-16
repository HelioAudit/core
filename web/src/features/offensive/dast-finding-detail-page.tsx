import { Link, Navigate, useParams } from "react-router-dom"

import { SeverityBadge } from "@/components/domain/severity-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getDastDomainById, getDastFindingById } from "@/mocks"
import { relativeTime } from "@/lib/format"

export function DastFindingDetailPage() {
  const { domainId = "", findingId = "" } = useParams()
  const domain = getDastDomainById(domainId)
  const finding = getDastFindingById(findingId)

  if (!domain || !finding || finding.domainId !== domain.id) {
    return <Navigate to={domain ? `/dast/${domain.id}` : "/dast"} replace />
  }

  const target = `https://${domain.host}${finding.path}`

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Attack surface", href: "/attack-surface" },
          { label: "DAST", href: "/dast" },
          { label: domain.host, href: `/dast/${domain.id}` },
          { label: finding.title },
        ]}
        title={finding.title}
        description={`${domain.host} · ${finding.category} · ${finding.firstSeenAt ? `first seen ${relativeTime(finding.firstSeenAt)}` : "DAST"}`}
        actions={<SeverityBadge severity={finding.severity} />}
      />

      <div className="flex flex-wrap gap-2">
        {finding.cwe ? (
          <Badge variant="outline" className="font-mono">
            {finding.cwe}
          </Badge>
        ) : null}
        {finding.method ? (
          <Badge variant="secondary" className="font-mono">
            {finding.method}
          </Badge>
        ) : null}
        <Badge variant="outline" className="capitalize">
          {domain.scanType.replace("_", " ")} scan
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Target</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="break-all font-mono text-sm">{target}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Description</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed text-muted-foreground">
          {finding.description}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Evidence</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-md bg-muted/50 p-3 font-mono text-xs leading-relaxed">
            {finding.evidence}
          </pre>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Remediation</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed">{finding.remediation}</CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        <Link to={`/dast/${domain.id}`} className="text-primary hover:underline">
          ← Back to {domain.host} findings
        </Link>
      </p>
    </div>
  )
}