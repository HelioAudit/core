import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { GitBranch } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { loadAuthState } from "@/lib/auth-storage"
import { useAuth } from "@/providers/auth-provider"

export function LoginPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from =
    (location.state as { from?: string } | null)?.from ?? "/dashboard"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const result = auth.login(email, password)
    if (!result.ok) {
      setError(result.error)
      return
    }
    const next = loadAuthState()
    const target = next.onboardingComplete
      ? from.startsWith("/login") || from === "/onboarding"
        ? "/dashboard"
        : from
      : "/onboarding"
    navigate(target, { replace: true })
  }

  function handleGitHub() {
    auth.continueWithGitHub()
    navigate("/dashboard", { replace: true })
  }

  return (
    <Card className="border-border/80 bg-card/95 shadow-xl shadow-black/10 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>
          Use your work email to access your organization workspace.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                to="/forgot-password"
                className="text-xs text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Continue
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGitHub}
          >
            <GitBranch />
            Continue with GitHub
          </Button>
        </CardContent>
      </form>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        No account?{" "}
        <Link to="/signup" className="text-primary hover:underline">
          Create one
        </Link>
      </CardFooter>
    </Card>
  )
}