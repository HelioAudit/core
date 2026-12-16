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
import { cloudThreatSignals } from "@/mocks/pentest"
import { relativeTime } from "@/lib/format"

export function CloudThreatsPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Attack surface", href: "/attack-surface" },
          { label: "Cloud threats" },
        ]}
        title="Cloud threat detection"
        description="Live signals from API Gateway, ALB, and connected accounts."
      />

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Source IP</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Summary</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cloudThreatSignals.map((signal) => (
              <TableRow key={signal.id}>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {relativeTime(signal.detectedAt)}
                </TableCell>
                <TableCell>{signal.region}</TableCell>
                <TableCell>{signal.service}</TableCell>
                <TableCell className="font-mono text-sm">{signal.sourceIp}</TableCell>
                <TableCell>
                  <SeverityBadge severity={signal.severity} />
                </TableCell>
                <TableCell className="max-w-xl">{signal.summary}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}