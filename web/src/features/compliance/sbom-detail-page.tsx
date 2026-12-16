import { Navigate, useParams } from "react-router-dom"

import { PageHeader } from "@/components/layout/page-header"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getRepositoryById, getSbomForRepository } from "@/mocks"

export function SbomDetailPage() {
  const { repoId = "" } = useParams()
  const repo = getRepositoryById(repoId)

  if (!repo) {
    return <Navigate to="/compliance" replace />
  }

  const components = getSbomForRepository(repo.id)

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Compliance", href: "/compliance" },
          { label: "SBOM" },
          { label: repo.fullName },
        ]}
        title="SBOM inventory"
        description={`${repo.fullName} · ${components.length} components`}
      />

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Package</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>License</TableHead>
              <TableHead>Ecosystem</TableHead>
              <TableHead>Vulns</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {components.map((pkg) => (
              <TableRow key={pkg.id}>
                <TableCell className="font-mono text-sm">{pkg.name}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {pkg.version}
                </TableCell>
                <TableCell className="text-sm">{pkg.license}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {pkg.ecosystem}
                </TableCell>
                <TableCell className="font-mono tabular-nums">
                  {pkg.vulnerabilityCount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}