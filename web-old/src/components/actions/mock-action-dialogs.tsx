import { useEffect, useMemo, useState } from "react"
import { GitBranch, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { GitProviderLabel } from "@/components/domain/git-provider-icon"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useMockStore } from "@/hooks/use-mock-store"
import { isScannerConfigured, ScanApiError } from "@/lib/scanner"
import {
  normalizeGithubScanUrl,
  repoUrlFromFullName,
} from "@/lib/scanner/utils"
import { GitProviderPicker } from "@/components/domain/git-provider-picker"
import { gitProviderBrand } from "@/lib/git-provider-brand"
import { providerLabels } from "@/lib/provider-labels"
import { getBranchesForRepository } from "@/mocks"
import type { GitProvider, Repository, Role } from "@/mocks/types"

type TriggerProps = {
  children: React.ReactNode
}

function resolveGithubScanUrl(
  githubUrl: string,
  repo: Repository | undefined
): string | null {
  const trimmed = githubUrl.trim()
  if (trimmed) return normalizeGithubScanUrl(trimmed)
  if (repo?.provider === "github") {
    return repoUrlFromFullName(repo.fullName)
  }
  return null
}

export function ScanDialog({ children, repoId }: TriggerProps & { repoId?: string }) {
  const { repositories, actions } = useMockStore()
  const [open, setOpen] = useState(false)
  const [selectedRepo, setSelectedRepo] = useState(repoId ?? repositories[0]?.id ?? "")
  const [selectedBranch, setSelectedBranch] = useState("")
  const [githubUrl, setGithubUrl] = useState("")
  const [scanning, setScanning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [step, setStep] = useState("Preparing scan…")
  const [scanError, setScanError] = useState<string | null>(null)

  const activeRepo = useMemo(
    () => repositories.find((r) => r.id === (repoId ?? selectedRepo)),
    [repoId, repositories, selectedRepo]
  )

  const branches = useMemo(
    () => (activeRepo ? getBranchesForRepository(activeRepo.id) : []),
    [activeRepo]
  )

  const isPinnedRepo = Boolean(repoId)
  const canScanConnectedGithub = activeRepo?.provider === "github"
  const showBranchPicker = Boolean(activeRepo) && branches.length > 0
  const showAdHocUrl = !isPinnedRepo && !canScanConnectedGithub

  useEffect(() => {
    if (!open || !activeRepo) return
    setSelectedBranch(activeRepo.defaultBranch)
  }, [open, activeRepo?.id, activeRepo?.defaultBranch])

  async function handleScan() {
    if (!isScannerConfigured()) {
      toast.error(
        "Add VITE_SCANNER_API_TOKEN to core/web-new/.env (same as the landing quick test)."
      )
      return
    }

    if (activeRepo && activeRepo.provider !== "github") {
      toast.error(
        "Live Quick Test scans support public GitHub repositories only."
      )
      return
    }

    const repoUrl = resolveGithubScanUrl(githubUrl, activeRepo)
    if (!repoUrl) {
      toast.error(
        "Enter a public GitHub URL or pick a connected GitHub repository."
      )
      return
    }

    if (!selectedBranch.trim()) {
      toast.error("Select a branch to scan.")
      return
    }

    setScanning(true)
    setScanError(null)
    setProgress(0)
    setStep(`Cloning ${selectedBranch}…`)

    try {
      await actions.runLiveScan({
        repoUrl,
        repoId: repoId ?? activeRepo?.id,
        branch: selectedBranch,
        onProgress: ({ step: nextStep, progress: nextProgress }) => {
          setStep(nextStep)
          setProgress((prev) => Math.max(prev, nextProgress))
        },
      })
      setOpen(false)
      setGithubUrl("")
    } catch (err) {
      const message =
        err instanceof ScanApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Scan failed. Please try again."
      setScanError(message)
      toast.error(message)
    } finally {
      setScanning(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (scanning) return
        setOpen(next)
        if (next) {
          if (repoId) setGithubUrl("")
          setScanError(null)
        } else {
          setScanError(null)
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isPinnedRepo ? "Scan branch" : "Run security scan"}
          </DialogTitle>
          <DialogDescription>
            {isPinnedRepo && activeRepo
              ? `Run a whole-branch security scan on ${activeRepo.fullName}.`
              : "Uses the Quick Test scanner — public GitHub repositories."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {isPinnedRepo ? (
            activeRepo ? (
              <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                <GitProviderLabel
                  provider={activeRepo.provider}
                  className="text-sm font-medium text-foreground"
                />
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {activeRepo.fullName}
                </p>
              </div>
            ) : null
          ) : (
            <div className="space-y-2">
              <Label>Workspace repository</Label>
              <Select value={selectedRepo} onValueChange={setSelectedRepo}>
                <SelectTrigger>
                  <SelectValue placeholder="Select repo" />
                </SelectTrigger>
                <SelectContent>
                  {repositories.map((repo) => (
                    <SelectItem key={repo.id} value={repo.id}>
                      {repo.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showBranchPicker ? (
            <div className="space-y-2">
              <Label htmlFor="scan-branch">Branch</Label>
              <Select
                value={selectedBranch}
                onValueChange={(value) => {
                  setSelectedBranch(value)
                  setScanError(null)
                }}
                disabled={scanning}
              >
                <SelectTrigger id="scan-branch">
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch.name} value={branch.name}>
                      <span className="flex items-center gap-2">
                        <GitBranch className="size-3.5 text-muted-foreground" />
                        <span className="font-mono text-xs">{branch.name}</span>
                        {branch.kind === "default" ? (
                          <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                            Default
                          </Badge>
                        ) : branch.kind === "pull_request" ? (
                          <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
                            PR branch
                          </Badge>
                        ) : null}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Includes default, release, and active PR branches for this repository.
              </p>
            </div>
          ) : null}

          {activeRepo && activeRepo.provider !== "github" ? (
            <Alert>
              <AlertTitle>GitHub required for live scan</AlertTitle>
              <AlertDescription className="text-sm">
                Quick Test clones public GitHub repositories. Connect a GitHub repo
                or use Scan from the dashboard with a GitHub URL.
              </AlertDescription>
            </Alert>
          ) : null}

          {showAdHocUrl ? (
            <div className="space-y-2">
              <Label htmlFor="scan-url">GitHub repository URL</Label>
              <Input
                id="scan-url"
                className="font-mono text-xs"
                placeholder="https://github.com/owner/repo"
                value={githubUrl}
                disabled={scanning}
                onChange={(e) => {
                  setGithubUrl(e.target.value)
                  setScanError(null)
                }}
              />
            </div>
          ) : null}

          {scanError ? (
            <Alert variant="destructive">
              <AlertTitle>Scan failed</AlertTitle>
              <AlertDescription className="text-sm leading-relaxed">
                {scanError}
              </AlertDescription>
            </Alert>
          ) : null}

          {scanning ? (
            <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin text-primary" />
                  {step}
                </span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <Button variant="outline" disabled={scanning} onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={
              scanning ||
              Boolean(activeRepo && activeRepo.provider !== "github") ||
              (showBranchPicker && !selectedBranch)
            }
            onClick={() => void handleScan()}
          >
            {scanning ? "Scanning…" : isPinnedRepo ? "Start branch scan" : "Start scan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function ConnectRepoDialog({ children }: TriggerProps) {
  const { actions } = useMockStore()
  const [open, setOpen] = useState(false)
  const [provider, setProvider] = useState<GitProvider>("github")
  const [url, setUrl] = useState(() => gitProviderBrand("github").exampleUrl)

  const activeBrand = gitProviderBrand(provider)

  const onProviderChange = (next: GitProvider) => {
    setProvider(next)
    setUrl(gitProviderBrand(next).exampleUrl)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Connect repository</DialogTitle>
          <DialogDescription>
            Choose your Git host and paste a repository URL. You&apos;ll authorize
            access with {activeBrand.label} in production.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          <div className="space-y-2">
            <Label>Git provider</Label>
            <GitProviderPicker value={provider} onChange={onProviderChange} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="connect-url">Repository URL</Label>
            <Input
              id="connect-url"
              className="font-mono text-xs"
              placeholder={activeBrand.exampleUrl}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Example for {activeBrand.label}:{" "}
              <span className="font-mono text-foreground/80">{activeBrand.exampleUrl}</span>
            </p>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <p className="text-xs text-muted-foreground max-sm:hidden">
            Read-only access · branch default branch
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                actions.connectRepository({ url, provider })
                setOpen(false)
              }}
            >
              Connect with {activeBrand.label}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function InviteMemberDialog({ children }: TriggerProps) {
  const { actions } = useMockStore()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<Role>("member")

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite member</DialogTitle>
          <DialogDescription>
            Sends an email invitation with the role you select.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invite-email">Email</Label>
            <Input
              id="invite-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v as Role)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!email.trim()}
            onClick={() => {
              actions.inviteMember({ email, role })
              setEmail("")
              setOpen(false)
            }}
          >
            Send invite
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}