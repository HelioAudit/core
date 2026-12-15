import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { clearSession } from "@/lib/auth/session";

/** Placeholder after sign-in until the main console ships. */
export function HomePage() {
  const navigate = useNavigate();

  function onSignOut() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        HelioAudit workspace
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        You are signed in. Dashboard routes will live here.
      </p>
      <Button type="button" variant="outline" onClick={onSignOut}>
        Sign out
      </Button>
    </div>
  );
}