import { Badge } from "@/components/ui/badge"
import type { Role } from "@/mocks/types"
import { cn } from "@/lib/utils"

export function RoleBadge({ role, className }: { role: Role; className?: string }) {
  return (
    <Badge variant="secondary" className={cn("capitalize", className)}>
      {role}
    </Badge>
  )
}