import type { ReactNode } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function StatCard({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: string
  value: ReactNode
  hint?: string
  icon?: ReactNode
  className?: string
}) {
  return (
    <Card
      size="sm"
      className={cn("helio-card-lift min-w-0 bg-card/90 backdrop-blur-sm", className)}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0">
          <CardDescription className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            {label}
          </CardDescription>
          <CardTitle className="mt-2 font-mono text-3xl font-medium tabular-nums tracking-tight">
            {value}
          </CardTitle>
        </div>
        {icon ? (
          <span className="flex size-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/5 text-primary">
            {icon}
          </span>
        ) : null}
      </CardHeader>
      {hint ? (
        <CardContent className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </CardContent>
      ) : null}
    </Card>
  )
}