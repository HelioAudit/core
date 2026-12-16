import {
  GitPullRequest,
  Radar,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { relativeTime } from "@/lib/format"
import { getActivity } from "@/mocks"
import type { ActivityKind } from "@/mocks/types"

const icons: Record<ActivityKind, typeof ShieldCheck> = {
  scan: ShieldCheck,
  finding: ShieldAlert,
  review: GitPullRequest,
  policy: Radar,
}

export function ActivityFeed() {
  const items = getActivity()

  return (
    <Card className="helio-card-lift min-w-0 bg-card/90 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription>Latest scans, reviews, and gates.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => {
          const Icon = icons[item.kind]

          return (
            <div key={item.id} className="flex gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                <Icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium">{item.title}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {item.detail}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {relativeTime(item.at)}
                </p>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
