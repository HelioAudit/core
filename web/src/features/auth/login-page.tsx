import { ArrowRight, Lock, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { AuthField } from "@/components/auth/auth-field";
import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthPageHeader } from "@/components/auth/auth-page-header";
import { Button } from "@/components/ui/button";
import { signin, type LoginLocationState } from "@/lib/api/auth";
import { isRequestCancelled, toUserFacingError } from "@/lib/api/errors";
import { persistTokenPair } from "@/lib/auth/session";

function readInitialEmail(
  searchParams: URLSearchParams,
  locationState: LoginLocationState | null,
): string {
  const fromQuery = searchParams.get("email")?.trim().toLowerCase() ?? "";
  if (fromQuery) {
    return fromQuery;
  }
  return locationState?.email?.trim().toLowerCase() ?? "";
}

/** Email + password only (no GitHub OAuth on this form). */
export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const locationState = (location.state ?? null) as LoginLocationState | null;
  const abortRef = useRef<AbortController | null>(null);

  const [email, setEmail] = useState(() =>
    readInitialEmail(searchParams, locationState),
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(
    () => locationState?.message ?? null,
  );
  const [submitting, setSubmitting] = useState(false);
  const verifiedFromEmail = Boolean(locationState?.verified);

  useEffect(() => {
    if (!verifiedFromEmail || !locationState?.email) {
      return;
    }
    setEmail(locationState.email.trim().toLowerCase());
  }, [verifiedFromEmail, locationState?.email]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError("Enter your email and password.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSubmitting(true);
    try {
      const tokens = await signin(
        { email: trimmedEmail, password },
        controller.signal,
      );
      persistTokenPair(tokens);
      const from =
        typeof location.state === "object" &&
        location.state !== null &&
        "from" in location.state &&
        typeof (location.state as { from?: string }).from === "string"
          ? (location.state as { from: string }).from
          : "/dashboard";
      navigate(from, { replace: true });
    } catch (cause) {
      if (isRequestCancelled(cause)) {
        return;
      }
      setError(toUserFacingError(cause));
    } finally {
      if (abortRef.current === controller) {
        setSubmitting(false);
      }
    }
  }

  return (
    <AuthFormCard accent embedded>
      <AuthPageHeader
        title="Welcome back"
        description="Sign in to your HelioAudit workspace."
      />
      <form className="space-y-4" onSubmit={onSubmit}>
        {statusMessage ? (
          <p
            className={
              verifiedFromEmail
                ? "rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground"
                : "text-sm text-primary"
            }
            role="status"
          >
            {statusMessage}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <AuthField
          label="Work email"
          type="email"
          icon={Mail}
          placeholder="you@company.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          required
          disabled={submitting || verifiedFromEmail}
        />
        <div className="space-y-2">
          <AuthField
            label="Password"
            type="password"
            icon={Lock}
            placeholder="Enter your password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            required
            disabled={submitting}
          />
          <Link
            to="/forgot-password"
            className="ml-auto block w-fit pt-1 text-sm text-primary underline underline-offset-2"
          >
            Forgot password?
          </Link>
        </div>
        <Button
          type="submit"
          disabled={submitting}
          className="helio-btn-primary h-11 w-full border-0 font-semibold text-primary-foreground"
        >
          {submitting ? "Signing in…" : "Sign in"}
          <ArrowRight className="size-4" />
        </Button>
        <p className="pt-2 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-medium text-primary underline underline-offset-2"
          >
            Create account
          </Link>
        </p>
      </form>
    </AuthFormCard>
  );
}