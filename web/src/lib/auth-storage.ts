import type { MockSession } from "@/mocks/types"

const AUTH_STORAGE_KEY = "helio_mock_auth_v1"

export type StoredAuthUser = {
  id: string
  name: string
  email: string
}

export type StoredAuthState = {
  isAuthenticated: boolean
  onboardingComplete: boolean
  user: StoredAuthUser
  workspace: MockSession["workspace"]
  organization: MockSession["organization"]
}

const defaultAuth: StoredAuthState = {
  isAuthenticated: false,
  onboardingComplete: false,
  user: {
    id: "usr_maya",
    name: "Maya Chen",
    email: "maya@acme.dev",
  },
  workspace: {
    id: "ws_acme",
    organizationId: "org_acme",
    name: "Acme Engineering",
    slug: "acme",
  },
  organization: {
    id: "org_acme",
    name: "Acme",
    slug: "acme",
  },
}

export function loadAuthState(): StoredAuthState {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return { ...defaultAuth }
    const parsed = JSON.parse(raw) as StoredAuthState
    return { ...defaultAuth, ...parsed, user: { ...defaultAuth.user, ...parsed.user } }
  } catch {
    return { ...defaultAuth }
  }
}

export function saveAuthState(state: StoredAuthState) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state))
}

export function clearAuthState() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}