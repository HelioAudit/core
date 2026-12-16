import { useState } from "react"
import { useNavigate } from "react-router"
import { Check, GitBranch, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { GitProviderPicker } from "@/components/domain/git-provider-picker"
import { gitProviderBrand } from "@/lib/git-provider-brand"
import type { GitProvider, Role } from "@/mocks/types"
import { useMockStore } from "@/hooks/use-mock-store"

const steps = [
  { id: 1, label: "Workspace", icon: Check },
  { id: 2, label: "Git provider", icon: GitBranch },
  { id: 3, label: "Invite team", icon: UserPlus },
] as const

export function OnboardingPage() {
  const { session, actions } = useMockStore()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [workspaceName, setWorkspaceName] = useState(session.workspace.name)
  const [workspaceSlug, setWorkspaceSlug] = useState(session.workspace.slug)
  const [provider, setProvider] = useState<GitProvider>("github")
  const [repoUrl, setRepoUrl] = useState(
    () => gitProviderBrand("github").exampleUrl
  )
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<Role>("member")

  function finish() {
    actions.saveWorkspace({ name: workspaceName, slug: workspaceSlug })
    navigate("/dashboard", { replace: true })
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome, {session.user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Three quick steps to connect code and invite your team.
        </p>
      </div>

      <ol className="flex gap-2">
        {steps.map((item) => (
          <li
            key={item.id}
            className={cn(
              "flex flex-1 items-center gap-2 rounded-lg border px-3 py-2 text-sm",
              step === item.id
                ? "border-primary/50 bg-primary/5"
                : "border-border text-muted-foreground"
            )}
          >
            <item.icon className="size-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </li>
        ))}
      </ol>

      {step === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle>Name your workspace</CardTitle>
            <CardDescription>
              Shown in the sidebar switcher and reports.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ws-name">Workspace name</Label>
              <Input
                id="ws-name"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ws-slug">Slug</Label>
              <Input
                id="ws-slug"
                className="font-mono"
                value={workspaceSlug}
                onChange={(e) => setWorkspaceSlug(e.target.value)}
              />
            </div>
            <Button onClick={() => setStep(2)} disabled={!workspaceName.trim()}>
              Continue
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <CardHeader>
            <CardTitle>Connect a repository</CardTitle>
            <CardDescription>
              Link your first repository to start scanning.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Git provider</Label>
              <GitProviderPicker
                value={provider}
                onChange={(next) => {
                  setProvider(next)
                  setRepoUrl(gitProviderBrand(next).exampleUrl)
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="repo-url">Repository URL</Label>
              <Input
                id="repo-url"
                className="font-mono text-xs"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(3)}>
                Skip
              </Button>
              <Button
                onClick={() => {
                  actions.connectRepository({ url: repoUrl, provider })
                  setStep(3)
                }}
              >
                Connect
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 3 ? (
        <Card>
          <CardHeader>
            <CardTitle>Invite a teammate</CardTitle>
            <CardDescription>Invite a colleague — you can skip this step.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@acme.dev"
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={inviteRole}
                onValueChange={(v) => setInviteRole(v as Role)}
              >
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
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={!inviteEmail.trim()}
                onClick={() => {
                  actions.inviteMember({ email: inviteEmail, role: inviteRole })
                  setInviteEmail("")
                }}
              >
                Send invite
              </Button>
              <Button onClick={finish}>Go to dashboard</Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}