import { Navigate, useParams } from "react-router-dom"

import { SeverityBadge } from "@/components/domain/severity-badge"
import { StatusBadge } from "@/components/domain/status-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { findingTypeLabels, relativeTime } from "@/lib/format"
import { useMockStore } from "@/hooks/use-mock-store"

export function FindingDetailPage() {
  const { findingId = "" } = useParams()
  const { getFindingById, getRepositoryById, actions } = useMockStore()
  const finding = getFindingById(findingId)

  if (!finding) {
    return <Navigate to="/findings" replace />
  }

  const repo = getRepositoryById(finding.repositoryId)

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Findings", href: "/findings" },
          { label: finding.id },
        ]}
        title={finding.title}
        description={`${repo?.fullName ?? finding.repositoryId} · ${finding.file}:${finding.line}`}
        actions={
          <>
            <Button
              variant="outline"
              disabled={finding.status === "snoozed"}
              onClick={() => actions.updateFindingStatus(finding.id, "snoozed")}
            >
              Snooze
            </Button>
            <Button
              disabled={finding.status === "resolved"}
              onClick={() => actions.updateFindingStatus(finding.id, "resolved")}
            >
              Mark resolved
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2">
        <SeverityBadge severity={finding.severity} />
        <StatusBadge status={finding.status} />
        <span className="inline-flex h-5 items-center rounded-4xl border border-border px-2 font-mono text-xs text-muted-foreground">
          {findingTypeLabels[finding.type]}
        </span>
        <span className="inline-flex h-5 items-center rounded-4xl border border-border px-2 font-mono text-xs text-muted-foreground capitalize">
          {finding.confidence} confidence
        </span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Description</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm leading-relaxed">
          <p>{finding.description}</p>
          <p className="text-xs text-muted-foreground">
            Opened {relativeTime(finding.createdAt)}
          </p>
        </CardContent>
      </Card>

      <Alert>
        <AlertTitle>AI recommendation</AlertTitle>
        <AlertDescription>{finding.recommendation}</AlertDescription>
      </Alert>

      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="font-mono text-sm">Code location</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-lg border border-border bg-background p-4 font-mono text-xs leading-relaxed">
            {`${finding.file}:${finding.line}\nconst tenantId = req.query.tenant;\nconst rows = db.query(\`SELECT * FROM orders WHERE tenant = '\${tenantId}'\`);\n// Recommendation: use parameterized queries and validate tenant scope.`}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}