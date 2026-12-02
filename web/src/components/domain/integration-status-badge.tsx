import { Badge } from "@/components/ui/badge"
import type { IntegrationStatus } from "@/mocks/types"
import { cn } from "@/lib/utils"

const labels: Record<IntegrationStatus, string> = {
  connected: "Connected",
  disconnected: "Not connected",
  error: "Error",
}

const tone: Record<IntegrationStatus, string> = {
  connected: "border-sev-low/30 bg-sev-low/10 text-sev-low",
  disconnected: "text-muted-foreground",
  error: "border-destructive/30 bg-destructive/10 text-destructive",
}

export function IntegrationStatusBadge({
  status,
  className,
}: {
  status: IntegrationStatus
  className?: string
}) {
  return (
    <Badge variant="outline" className={cn("font-mono", tone[status], className)}>
      {labels[status]}
    </Badge>
  )
}