import { Badge } from "@/components/ui/badge"
import type { ReviewState } from "@/mocks/types"
import { cn } from "@/lib/utils"

const labels: Record<ReviewState, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  failed: "Failed",
}

const tone: Record<ReviewState, string> = {
  pending: "text-muted-foreground",
  in_progress: "border-primary/30 bg-primary/10 text-primary",
  completed: "border-sev-low/30 bg-sev-low/10 text-sev-low",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
}

export function ReviewStateBadge({
  state,
  className,
}: {
  state: ReviewState
  className?: string
}) {
  return (
    <Badge variant="outline" className={cn("font-mono capitalize", tone[state], className)}>
      {labels[state]}
    </Badge>
  )
}