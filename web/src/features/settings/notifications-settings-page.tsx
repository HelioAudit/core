import { useState } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

const prefs = [
  { id: "critical", label: "Critical findings", defaultChecked: true },
  { id: "pr", label: "PR review completed", defaultChecked: true },
  { id: "scan", label: "Scan finished", defaultChecked: false },
  { id: "weekly", label: "Weekly digest", defaultChecked: true },
] as const

export function NotificationsSettingsPage() {
  const [state, setState] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(prefs.map((p) => [p.id, p.defaultChecked]))
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {prefs.map((pref) => (
          <div key={pref.id} className="flex items-center justify-between gap-4">
            <Label htmlFor={pref.id}>{pref.label}</Label>
            <Switch
              id={pref.id}
              checked={state[pref.id]}
              onCheckedChange={(checked) =>
                setState((s) => ({ ...s, [pref.id]: checked }))
              }
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}