import { useMemo, useState } from "react"
import { Link } from "react-router-dom"

import { SeverityBadge } from "@/components/domain/severity-badge"
import { StatusBadge } from "@/components/domain/status-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { getPatches } from "@/mocks/runtime-patches"
import type { FindingStatus, Severity } from "@/mocks/types"

export function FindingsPage() {
  const { findings: all, getRepositoryById } = useMockStore()
  const [query, setQuery] = useState(() => getPatches().searchQuery)
  const [severity, setSeverity] = useState<Severity | "all">("all")
  const [status, setStatus] = useState<FindingStatus | "all">("all")

  const filtered = useMemo(() => {
    return all.filter((finding) => {
      if (severity !== "all" && finding.severity !== severity) return false
      if (status !== "all" && finding.status !== status) return false
      if (!query.trim()) return true
      const q = query.toLowerCase()
      return (
        finding.title.toLowerCase().includes(q) ||
        finding.id.toLowerCase().includes(q) ||
        finding.file.toLowerCase().includes(q)
      )
    })
  }, [all, query, severity, status])

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Findings"
        description="Prioritized issues across repositories, severity, and status."
      />

      <Card className="gap-4 p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <Input
            type="search"
            placeholder="Search title, id, file…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="lg:min-w-64"
            aria-label="Search findings"
          />
          <Select
            value={severity}
            onValueChange={(v) => setSeverity(v as Severity | "all")}
          >
            <SelectTrigger className="w-full lg:w-40">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as FindingStatus | "all")}
          >
            <SelectTrigger className="w-full lg:w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="ignored">Ignored</SelectItem>
              <SelectItem value="snoozed">Snoozed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Severity</TableHead>
              <TableHead>Finding</TableHead>
              <TableHead>Repository</TableHead>
              <TableHead>File</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Opened</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((finding) => {
              const repo = getRepositoryById(finding.repositoryId)
              return (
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
                  <TableCell>
                    {repo ? (
                      <Link
                        to={`/repositories/${repo.id}`}
                        className="font-mono text-xs text-muted-foreground hover:text-foreground hover:underline"
                      >
                        {repo.fullName}
                      </Link>
                    ) : (
                      finding.repositoryId
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {finding.file}:{finding.line}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={finding.status} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {relativeTime(finding.createdAt)}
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