import { Check, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { AuthField } from "@/components/auth/auth-field";
import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthHeaderIcon } from "@/components/auth/auth-header-icon";
import { AuthPageHeader } from "@/components/auth/auth-page-header";
import { Button } from "@/components/ui/button";
import { requestPasswordReset } from "@/lib/api/auth";
import { isRequestCancelled, toUserFacingError } from "@/lib/api/errors";
import { PASSWORD_RESET_LINK_EXPIRY_MINUTES } from "@/lib/auth/auth-ui.constants";
import { maskEmail } from "@/lib/utils/mask-email";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resentAck, setResentAck] = useState(false);

  async function sendResetLink(targetEmail: string) {
    const trimmed = targetEmail.trim().toLowerCase();
    if (!trimmed) {
      return;
    }
    setError(null);
    setResentAck(false);
    setSubmitting(true);
    try {
      await requestPasswordReset({ email: trimmed });
      setSentTo(trimmed);
    } catch (cause) {
      if (!isRequestCancelled(cause)) {
        setError(toUserFacingError(cause));
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    await sendResetLink(email);
  }

  async function onResend() {
    if (!sentTo) {
      return;
    }
    setResending(true);
    setError(null);
    try {
      await requestPasswordReset({ email: sentTo });
      setResentAck(true);
    } catch (cause) {
      if (!isRequestCancelled(cause)) {
        setError(toUserFacingError(cause));
      }
    } finally {
      setResending(false);
    }
  }

  if (sentTo) {
    const resendNotice = resentAck
      ? "We sent another reset link."
      : null;

    return (
      <AuthFormCard back={{ to: "/login", label: "Back to sign in" }}>
        <AuthHeaderIcon icon={Check} size="lg" />
        <div className="mb-7 space-y-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Check your email
          </h2>
          <p className="text-sm text-muted-foreground">
            If an account exists for{" "}
            <span className="font-medium text-foreground">
              {maskEmail(sentTo)}
            </span>
            , we sent a password reset link. Open the link to choose a new
            password. It expires in {PASSWORD_RESET_LINK_EXPIRY_MINUTES}{" "}
            minutes.
          </p>
        </div>
        {resendNotice ? (
          <p className="mb-4 text-center text-sm text-primary" role="status">
            {resendNotice}
          </p>
        ) : null}
        {error ? (
          <p className="mb-4 text-center text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-muted-foreground">
            Didn&apos;t receive the email?
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={resending}
            onClick={() => void onResend()}
          >
            {resending ? "Sending…" : "Resend reset link"}
          </Button>
          <Link
            to="/login"
            className="text-sm font-medium text-primary underline underline-offset-2"
          >
            Back to sign in
          </Link>
        </div>
      </AuthFormCard>
    );
  }

  return (
    <AuthFormCard back={{ to: "/login", label: "Back to sign in" }}>
      <AuthHeaderIcon icon={Lock} />
      <AuthPageHeader
        centered
        title="Forgot your password?"
        description="Enter your email address and we'll send you a link to reset your password."
      />
      <form className="space-y-5" onSubmit={onSubmit}>
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <AuthField
          type="email"
          icon={Mail}
          placeholder="you@company.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          required
          disabled={submitting}
        />
        <Button
          type="submit"
          disabled={submitting}
          className="helio-btn-primary h-11 w-full border-0 font-semibold text-primary-foreground"
        >
          {submitting ? "Sending…" : "Send reset link"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Remember your password?{" "}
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