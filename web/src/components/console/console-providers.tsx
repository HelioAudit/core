import { useEffect } from "react";
import { Outlet } from "react-router-dom";

import { AuthProvider, useAuth } from "@/providers/auth-provider";

/** Seeds mock workspace session for console pages (real JWT already validated by RequireSession). */
function SeedMockConsoleAuth() {
  const auth = useAuth();

  useEffect(() => {
    if (!auth.isAuthenticated) {
      auth.login("maya@acme.dev", "password1");
    }
  }, [auth]);

  return <Outlet />;
}

export function ConsoleProviders() {
  return (
    <AuthProvider>
      <SeedMockConsoleAuth />
    </AuthProvider>
  );
}