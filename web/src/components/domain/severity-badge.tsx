import { Badge } from "@/components/ui/badge"
import { severityLabels } from "@/lib/format"
import type { Severity } from "@/mocks/types"
import { cn } from "@/lib/utils"

const severityClass: Record<Severity, string> = {
  critical: "border-sev-critical/30 bg-sev-critical/10 text-sev-critical",
  high: "border-sev-high/30 bg-sev-high/10 text-sev-high",
  medium: "border-sev-medium/30 bg-sev-medium/10 text-sev-medium",
  low: "border-sev-low/30 bg-sev-low/10 text-sev-low",
}

export function SeverityBadge({
  severity,
  className,
}: {
  severity: Severity
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn("font-mono uppercase", severityClass[severity], className)}
    >
      {severityLabels[severity]}
    </Badge>
  )
}
