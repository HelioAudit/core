import { useState } from "react"
import { Sparkles } from "lucide-react"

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
import { Textarea } from "@/components/ui/textarea"
import { useMockStore } from "@/hooks/use-mock-store"
import { aiPlanningTaskTags } from "@/mocks/ai-plans"

const BRIEF_MIN = 24

type TriggerProps = { children: React.ReactNode }

export function GeneratePlanDialog({ children }: TriggerProps) {
  const { repositories, actions } = useMockStore()
  const [open, setOpen] = useState(false)
  const [repoId, setRepoId] = useState(repositories[0]?.id ?? "")
  const [initiative, setInitiative] = useState<string>(aiPlanningTaskTags[0])
  const [title, setTitle] = useState("")
  const [brief, setBrief] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const briefValid = brief.trim().length >= BRIEF_MIN

  const onGenerate = async () => {
    if (!repoId || !briefValid) return
    setSubmitting(true)
    try {
      await actions.generateAiPlan({
        repositoryId: repoId,
        initiativeType: initiative,
        title: title.trim() || undefined,
        brief: brief.trim(),
      })
      setOpen(false)
      setTitle("")
      setBrief("")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-muted-foreground" />
            Generate implementation plan
          </DialogTitle>
          <DialogDescription>
            Describe what you need to deliver. You get a sequenced roadmap plus a Markdown
            agent brief (.md) you can attach to Cursor, Claude Code, or other coding agents.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-2">
            <Label htmlFor="plan-repo">Repository</Label>
            <Select value={repoId} onValueChange={setRepoId}>
              <SelectTrigger id="plan-repo" className="w-full">
                <SelectValue placeholder="Select repository" />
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

          <div className="space-y-2">
            <Label htmlFor="plan-type">Initiative type</Label>
            <Select value={initiative} onValueChange={setInitiative}>
              <SelectTrigger id="plan-type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {aiPlanningTaskTags.map((tag) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="plan-title">Plan title</Label>
            <Input
              id="plan-title"
              placeholder="e.g. NestJS 11 migration for payments-api"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="plan-brief">
              What should this plan cover? <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="plan-brief"
              placeholder="Goals, constraints, deadlines, systems affected, and what must not break — e.g. migrate to NestJS 11 while shipping weekly and keeping auth behavior identical."
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              {brief.trim().length}/{BRIEF_MIN} characters minimum
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button disabled={submitting || !repoId || !briefValid} onClick={onGenerate}>
            {submitting ? "Building plan…" : "Generate plan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}