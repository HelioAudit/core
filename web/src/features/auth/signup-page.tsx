import { useState } from "react"
import { Link, useNavigate } from "react-router"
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
import { useAuth } from "@/providers/auth-provider"

export function SignupPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const result = auth.signup({ name, email, password })
    if (!result.ok) {
      setError(result.error)
      return
    }
    navigate("/onboarding", { replace: true })
  }

  function handleGitHub() {
    auth.continueWithGitHub()
    navigate("/dashboard", { replace: true })
  }

  return (
    <Card className="border-border/80 bg-card/95 shadow-xl shadow-black/10 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Create account</CardTitle>
        <CardDescription>
          Start a new workspace — you’ll finish setup on the next screen.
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
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Work email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Create account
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
        Already have an account?{" "}
        <Link to="/login" className="text-primary hover:underline">
          Sign in
        </Link>
      </CardFooter>
    </Card>
  )
}