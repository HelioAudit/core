import { Link } from "react-router-dom"

import { StatCard } from "@/components/domain/stat-card"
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
import { getRepositories, getSbomComponents } from "@/mocks"

export function CompliancePage() {
  const repos = getRepositories()
  const allComponents = getSbomComponents()
  const withVulns = allComponents.filter((c) => c.vulnerabilityCount > 0).length
  const licenses = new Set(allComponents.map((c) => c.license)).size

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Compliance & SBOM"
        description="License policy coverage and software bill of materials."
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Components" value={allComponents.length} hint="Org-wide SBOM" />
        <StatCard label="Licenses" value={licenses} hint="Distinct SPDX IDs" />
        <StatCard label="Vulnerable pkgs" value={withVulns} hint="From SCA linkage" />
        <StatCard label="Repositories" value={repos.length} hint="With inventories" />
      </section>

      <Card className="p-5">
        <p className="text-sm font-medium text-foreground">Organization inventory</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {allComponents.length} components across {repos.length} repositories — SPDX licenses and
          SCA vulnerability counts.
        </p>
      </Card>

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Package</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Ecosystem</TableHead>
              <TableHead>License</TableHead>
              <TableHead>Vulns</TableHead>
              <TableHead>Repository</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allComponents.map((component) => {
              const repo = repos.find((r) => r.id === component.repositoryId)
              return (
                <TableRow key={component.id}>
                  <TableCell className="font-mono text-sm">{component.name}</TableCell>
                  <TableCell className="font-mono text-sm tabular-nums">
                    {component.version}
                  </TableCell>
                  <TableCell>{component.ecosystem}</TableCell>
                  <TableCell className="font-mono text-sm">{component.license}</TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {component.vulnerabilityCount}
                  </TableCell>
                  <TableCell>
                    {repo ? (
                      <Link
                        to={`/compliance/sbom/${repo.id}`}
                        className="font-mono text-sm text-primary hover:underline"
                      >
                        {repo.fullName}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Repository</TableHead>
              <TableHead>Components</TableHead>
              <TableHead>Vulns</TableHead>
              <TableHead>SBOM</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {repos.map((repo) => {
              const components = allComponents.filter(
                (c) => c.repositoryId === repo.id
              )
              const vulns = components.reduce(
                (sum, c) => sum + c.vulnerabilityCount,
                0
              )
              return (
                <TableRow key={repo.id}>
                  <TableCell>
                    <Link
                      to={`/repositories/${repo.id}`}
                      className="font-mono text-sm hover:underline"
                    >
                      {repo.fullName}
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {components.length}
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">{vulns}</TableCell>
                  <TableCell>
                    <Link
                      to={`/compliance/sbom/${repo.id}`}
                      className="text-sm text-primary hover:underline"
                    >
                      View inventory
                    </Link>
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