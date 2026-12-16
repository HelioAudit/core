import { useMemo, useState } from "react"
import { Link } from "react-router-dom"

import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import { GitProviderLabel } from "@/components/domain/git-provider-icon"
import { providerLabels } from "@/lib/provider-labels"
import { relativeTime } from "@/lib/format"
import { ConnectRepoDialog } from "@/components/actions/mock-action-dialogs"
import { useMockStore } from "@/hooks/use-mock-store"
import type { GitProvider } from "@/mocks/types"

function scoreTone(score: number) {
  if (score >= 80) return "text-sev-low"
  if (score >= 70) return "text-sev-medium"
  if (score >= 60) return "text-sev-high"
  return "text-sev-critical"
}

export function RepositoriesPage() {
  const { repositories: repos } = useMockStore()
  const [query, setQuery] = useState("")
  const [provider, setProvider] = useState<GitProvider | "all">("all")

  const filtered = useMemo(() => {
    return repos.filter((repo) => {
      if (provider !== "all" && repo.provider !== provider) return false
      if (!query.trim()) return true
      const q = query.toLowerCase()
      return (
        repo.fullName.toLowerCase().includes(q) ||
        (repo.language?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [provider, query, repos])

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Repositories"
        description={`${repos.length} connected repositories across GitHub and GitLab.`}
        actions={
          <ConnectRepoDialog>
            <Button>Connect repo</Button>
          </ConnectRepoDialog>
        }
      />

      <Card className="gap-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            type="search"
            placeholder="Search repositories…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="sm:max-w-xs"
            aria-label="Search repositories"
          />
          <Select
            value={provider}
            onValueChange={(value) =>
              setProvider(value as GitProvider | "all")
            }
          >
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Provider" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All providers</SelectItem>
              {(Object.keys(providerLabels) as GitProvider[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {providerLabels[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Repository</TableHead>
              <TableHead>Provider</TableHead>
              <TableHead>Language</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Open findings</TableHead>
              <TableHead>Last scan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((repo) => (
              <TableRow key={repo.id}>
                <TableCell>
                  <Link
                    to={`/repositories/${repo.id}`}
                    className="font-mono text-sm text-primary hover:underline"
                  >
                    {repo.fullName}
                  </Link>
                </TableCell>
                <TableCell>
                  <GitProviderLabel
                    provider={repo.provider}
                    className="text-sm text-muted-foreground"
                  />
                </TableCell>
                <TableCell className="text-sm">{repo.language ?? "—"}</TableCell>
                <TableCell>
                  <span
                    className={`font-mono text-sm tabular-nums ${scoreTone(repo.securityScore)}`}
                  >
                    {repo.securityScore}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-sm tabular-nums">
                  {repo.openFindings}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {relativeTime(repo.lastScannedAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}