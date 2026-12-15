import { Lock } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { AuthField } from "@/components/auth/auth-field";
import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthHeaderIcon } from "@/components/auth/auth-header-icon";
import { AuthPageHeader } from "@/components/auth/auth-page-header";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { Button } from "@/components/ui/button";
import { resetPassword } from "@/lib/api/auth";
import { isRequestCancelled, toUserFacingError } from "@/lib/api/errors";
import {
  isStrongPassword,
  validatePasswordMatch,
} from "@/lib/auth/password-policy";

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email")?.trim().toLowerCase() ?? "";
  const code = searchParams.get("code")?.trim() ?? "";
  const hasResetLink = Boolean(email && code);
  const abortRef = useRef<AbortController | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordReady = useMemo(
    () => isStrongPassword(password),
    [password],
  );

  const passwordsMatch = useMemo(
    () => password.length > 0 && password === confirmPassword,
    [password, confirmPassword],
  );

  const canSubmit = !submitting && passwordReady && passwordsMatch;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!isStrongPassword(password)) {
      setError(
        "Please meet all password requirements. Use uppercase, lowercase, a number, and a symbol.",
      );
      return;
    }

    const matchError = validatePasswordMatch(password, confirmPassword);
    if (matchError) {
      setError(matchError);
      return;
    }

    if (!hasResetLink) {
      setError("Open the reset link from your email to continue.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSubmitting(true);
    try {
      await resetPassword(
        { email, code, newPassword: password },
        controller.signal,
      );
      navigate("/password-reset/success", { replace: true });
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

  if (!hasResetLink) {
    return (
      <AuthFormCard back={{ to: "/forgot-password", label: "Back" }}>
        <AuthHeaderIcon icon={Lock} />
        <AuthPageHeader
          centered
          title="Reset your password"
          description="Open the reset link from your email to choose a new password."
        />
        <p className="text-center text-sm text-muted-foreground">
          Need a new link?{" "}
          <Link
            to="/forgot-password"
            className="font-medium text-primary underline underline-offset-2"
          >
            Request reset email
          </Link>
        </p>
      </AuthFormCard>
    );
  }

  return (
    <AuthFormCard back={{ to: "/forgot-password", label: "Back" }}>
      <AuthHeaderIcon icon={Lock} />
      <AuthPageHeader
        centered
        title="Reset your password"
        description="Enter your new password below."
      />
      <form className="space-y-4" onSubmit={onSubmit}>
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <div className="space-y-2">
          <AuthField
            label="New password"
            type="password"
            icon={Lock}
            placeholder="Create a new password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            required
            disabled={submitting}
          />
          <PasswordRequirements password={password} variant="meter" />
        </div>
        <AuthField
          label="Confirm new password"
          type="password"
          icon={Lock}
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          required
          disabled={submitting}
        />
        {confirmPassword && !passwordsMatch ? (
          <p className="text-sm text-destructive" role="alert">
            Passwords do not match.
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={!canSubmit}
          className="helio-btn-primary mt-2 h-11 w-full border-0 font-semibold text-primary-foreground"
        >
          {submitting ? "Resetting…" : "Reset password"}
        </Button>
      </form>
    </AuthFormCard>
  );
}