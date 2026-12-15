import { ArrowRight, Building2, Lock, Mail, User } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AuthField } from "@/components/auth/auth-field";
import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthPageHeader } from "@/components/auth/auth-page-header";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { Button } from "@/components/ui/button";
import { signup, type LoginLocationState } from "@/lib/api/auth";
import {
  isStrongPassword,
  validatePasswordMatch,
} from "@/lib/auth/password-policy";
import { isRequestCancelled, toUserFacingError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

export function SignupPage() {
  const navigate = useNavigate();
  const abortRef = useRef<AbortController | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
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

  const canSubmit =
    !submitting &&
    acceptedTerms &&
    passwordReady &&
    passwordsMatch &&
    name.trim() &&
    email.trim() &&
    organizationName.trim();

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedOrg = organizationName.trim();

    if (!trimmedName || !trimmedEmail || !trimmedOrg) {
      setError("Complete all fields.");
      return;
    }

    if (!acceptedTerms) {
      setError(
        "You must agree to the Terms of Service and Privacy Policy.",
      );
      return;
    }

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

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSubmitting(true);
    try {
      const signupResult = await signup(
        {
          name: trimmedName,
          email: trimmedEmail,
          organizationName: trimmedOrg,
          password,
        },
        controller.signal,
      );

      const normalizedEmail = trimmedEmail.toLowerCase();

      if (!signupResult.requiresEmailVerification) {
        const state: LoginLocationState = {
          message: signupResult.message,
          email: normalizedEmail,
        };
        const loginParams = new URLSearchParams({ email: normalizedEmail });
        navigate(`/login?${loginParams.toString()}`, { state, replace: true });
        return;
      }

      const params = new URLSearchParams({
        email: normalizedEmail,
      });
      navigate(`/verify-email?${params.toString()}`, { replace: true });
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
        title="Create your account"
        description="Get started with HelioAudit."
      />
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <AuthField
          label="Full name"
          icon={User}
          placeholder="John Doe"
          value={name}
          onChange={setName}
          autoComplete="name"
          required
          disabled={submitting}
        />
        <AuthField
          label="Work email"
          type="email"
          icon={Mail}
          placeholder="you@company.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          required
          disabled={submitting}
        />
        <AuthField
          label="Organization name"
          icon={Building2}
          placeholder="Acme Inc."
          value={organizationName}
          onChange={setOrganizationName}
          autoComplete="organization"
          required
          disabled={submitting}
        />
        <div className="space-y-2">
          <AuthField
            label="Password"
            type="password"
            icon={Lock}
            placeholder="Create a password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            required
            disabled={submitting}
          />
          <PasswordRequirements password={password} variant="meter" />
        </div>
        <AuthField
          label="Confirm password"
          type="password"
          icon={Lock}
          placeholder="Re-enter your password"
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
        <label
          className={cn(
            "flex cursor-pointer items-start gap-2.5 text-sm leading-snug text-muted-foreground",
            submitting && "pointer-events-none opacity-60",
          )}
        >
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            disabled={submitting}
          />
          <span>
            I agree to the{" "}
            <Link
              to="/login"
              className="text-foreground underline underline-offset-2 hover:text-primary"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              to="/login"
              className="text-foreground underline underline-offset-2 hover:text-primary"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        <Button
          type="submit"
          disabled={!canSubmit}
          className="helio-btn-primary h-11 w-full border-0 font-semibold text-primary-foreground"
        >
          {submitting ? "Creating account…" : "Create account"}
          <ArrowRight className="size-4" />
        </Button>
        <p className="pt-2 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-primary underline underline-offset-2"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthFormCard>
  );
}