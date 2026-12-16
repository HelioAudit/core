import { Navigate, Outlet } from "react-router-dom";

import { hasSession } from "@/lib/auth/session";

/** Auth marketing routes: skip login/signup when already signed in. */
export function RedirectIfAuthenticated() {
  if (hasSession()) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}