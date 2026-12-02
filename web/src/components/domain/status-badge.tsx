import { Badge } from "@/components/ui/badge"
import type { FindingStatus } from "@/mocks/types"
import { cn } from "@/lib/utils"

const statusLabel: Record<FindingStatus, string> = {
  open: "Open",
  resolved: "Resolved",
  ignored: "Ignored",
  snoozed: "Snoozed",
}

export function StatusBadge({
  status,
  className,
}: {
  status: FindingStatus
  className?: string
}) {
  return (
    <Badge
      variant="secondary"
      className={cn("font-mono capitalize", className)}
    >
      {statusLabel[status]}
    </Badge>
  )
}
