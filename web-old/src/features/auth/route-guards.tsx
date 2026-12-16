import { Navigate, Outlet, useLocation } from "react-router"

import { useAuth } from "@/providers/auth-provider"

export function RootRedirect() {
  const { isAuthenticated, onboardingComplete } = useAuth()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  if (!onboardingComplete) {
    return <Navigate to="/onboarding" replace />
  }
  return <Navigate to="/dashboard" replace />
}

export function GuestOnly() {
  const { isAuthenticated, onboardingComplete } = useAuth()
  if (isAuthenticated) {
    return (
      <Navigate
        to={onboardingComplete ? "/dashboard" : "/onboarding"}
        replace
      />
    )
  }
  return <Outlet />
}

export function RequireAuth() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export function OnboardingOnly() {
  const { onboardingComplete } = useAuth()
  if (onboardingComplete) {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}

export function RequireOnboarding() {
  const { onboardingComplete } = useAuth()
  if (!onboardingComplete) {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}