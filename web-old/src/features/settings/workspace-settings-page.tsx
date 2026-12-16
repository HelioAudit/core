import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMockStore } from "@/hooks/use-mock-store"

export function WorkspaceSettingsPage() {
  const { session, actions } = useMockStore()
  const [name, setName] = useState(session.workspace.name)
  const [slug, setSlug] = useState(session.workspace.slug)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="ws-name">Name</Label>
          <Input
            id="ws-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ws-slug">Slug</Label>
          <Input
            id="ws-slug"
            className="font-mono"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
        </div>
        <Button onClick={() => actions.saveWorkspace({ name, slug })}>
          Save workspace
        </Button>
      </CardContent>
    </Card>
  )
}