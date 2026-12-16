import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react"

import {
  clearAuthState,
  loadAuthState,
  saveAuthState,
  type StoredAuthState,
  type StoredAuthUser,
} from "@/lib/auth-storage"

type AuthContextValue = {
  state: StoredAuthState
  isAuthenticated: boolean
  onboardingComplete: boolean
  login: (email: string, password: string) => { ok: true } | { ok: false; error: string }
  signup: (input: {
    name: string
    email: string
    password: string
  }) => { ok: true } | { ok: false; error: string }
  logout: () => void
  completeOnboarding: (workspace: { name: string; slug: string }) => void
  requestPasswordReset: (email: string) => { ok: true }
  resetPassword: (password: string) => { ok: true }
  continueWithGitHub: () => { ok: true }
}

const AuthContext = createContext<AuthContextValue | null>(null)

let authState = loadAuthState()
const authListeners = new Set<() => void>()

function notifyAuth() {
  authListeners.forEach((listener) => listener())
}

function setAuthState(next: StoredAuthState) {
  authState = next
  saveAuthState(next)
  notifyAuth()
}

function subscribeAuth(listener: () => void) {
  authListeners.add(listener)
  return () => authListeners.delete(listener)
}

function getAuthSnapshot() {
  return authState
}

function validateCredentials(email: string, password: string) {
  if (!email.trim() || !password.trim()) {
    return "Enter your email and password."
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address."
  }
  if (password.length < 6) {
    return "Password must be at least 6 characters."
  }
  return null
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthSnapshot)

  const login = useCallback((email: string, password: string) => {
    const error = validateCredentials(email, password)
    if (error) return { ok: false as const, error }

    const normalizedEmail = email.trim().toLowerCase()
    const user: StoredAuthUser = {
      id: `usr_${normalizedEmail.split("@")[0] ?? "user"}`,
      name:
        normalizedEmail === "maya@acme.dev"
          ? "Maya Chen"
          : normalizedEmail.split("@")[0] ?? "User",
      email: normalizedEmail,
    }

    setAuthState({
      ...state,
      isAuthenticated: true,
      onboardingComplete: true,
      user,
      workspace:
        normalizedEmail === "maya@acme.dev"
          ? defaultAuthWorkspace()
          : state.workspace,
      organization:
        normalizedEmail === "maya@acme.dev"
          ? defaultAuthOrganization()
          : state.organization,
    })

    return { ok: true as const }
  }, [state])

  const signup = useCallback(
    (input: { name: string; email: string; password: string }) => {
      if (!input.name.trim()) return { ok: false as const, error: "Name is required." }
      const error = validateCredentials(input.email, input.password)
      if (error) return { ok: false as const, error }

      setAuthState({
        ...state,
        isAuthenticated: true,
        onboardingComplete: false,
        user: {
          id: `usr_${Date.now()}`,
          name: input.name.trim(),
          email: input.email.trim().toLowerCase(),
        },
        workspace: {
          id: "ws_new",
          organizationId: "org_new",
          name: `${input.name.trim()}'s workspace`,
          slug: "new-workspace",
        },
        organization: {
          id: "org_new",
          name: `${input.name.trim()}'s org`,
          slug: "new-org",
        },
      })
      return { ok: true as const }
    },
    [state]
  )

  const logout = useCallback(() => {
    clearAuthState()
    authState = loadAuthState()
    notifyAuth()
  }, [])

  const completeOnboarding = useCallback(
    (workspace: { name: string; slug: string }) => {
      setAuthState({
        ...state,
        onboardingComplete: true,
        workspace: {
          ...state.workspace,
          name: workspace.name,
          slug: workspace.slug,
        },
      })
    },
    [state]
  )

  const requestPasswordReset = useCallback((_email: string) => ({ ok: true as const }), [])

  const resetPassword = useCallback((_password: string) => ({ ok: true as const }), [])

  const continueWithGitHub = useCallback(() => {
    setAuthState({
      ...state,
      isAuthenticated: true,
      onboardingComplete: true,
      user: {
        id: "usr_github",
        name: "GitHub User",
        email: "github-user@acme.dev",
      },
    })
    return { ok: true as const }
  }, [state])

  const value = useMemo<AuthContextValue>(
    () => ({
      state,
      isAuthenticated: state.isAuthenticated,
      onboardingComplete: state.onboardingComplete,
      login,
      signup,
      logout,
      completeOnboarding,
      requestPasswordReset,
      resetPassword,
      continueWithGitHub,
    }),
    [
      state,
      login,
      signup,
      logout,
      completeOnboarding,
      requestPasswordReset,
      resetPassword,
      continueWithGitHub,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}

function defaultAuthWorkspace() {
  return {
    id: "ws_acme",
    organizationId: "org_acme",
    name: "Acme Engineering",
    slug: "acme",
  }
}

function defaultAuthOrganization() {
  return {
    id: "org_acme",
    name: "Acme",
    slug: "acme",
  }
}