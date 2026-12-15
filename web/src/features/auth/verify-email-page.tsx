import { Check, Loader2, Mail, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthHeaderIcon } from "@/components/auth/auth-header-icon";
import { Button } from "@/components/ui/button";
import {
  resendVerificationEmail,
  verifyEmailCode,
  type LoginLocationState,
} from "@/lib/api/auth";
import { isRequestCancelled, toUserFacingError } from "@/lib/api/errors";
import { VERIFY_EMAIL_REDIRECT_SECONDS } from "@/lib/auth/auth-ui.constants";
import { maskEmail } from "@/lib/utils/mask-email";

type PagePhase = "check-email" | "auto-verifying" | "success" | "error";

function loginAfterVerifyPath(email: string): string {
  if (!email) {
    return "/login";
  }
  const params = new URLSearchParams({ email });
  return `/login?${params.toString()}`;
}

function loginAfterVerifyState(email: string): LoginLocationState {
  return {
    verified: true,
    email: email || undefined,
    message: "Email verified successfully. You can sign in now.",
  };
}

function loginAfterErrorPath(email: string): string {
  return loginAfterVerifyPath(email);
}

function hasVerifyLinkParams(email: string, code: string): boolean {
  return Boolean(email && code);
}

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryEmail = searchParams.get("email")?.trim().toLowerCase() ?? "";
  const queryCode = searchParams.get("code")?.trim() ?? "";

  const [phase, setPhase] = useState<PagePhase>(() =>
    hasVerifyLinkParams(queryEmail, queryCode) ? "auto-verifying" : "check-email",
  );
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(VERIFY_EMAIL_REDIRECT_SECONDS);

  useEffect(() => {
    if (!hasVerifyLinkParams(queryEmail, queryCode)) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    void (async () => {
      setError(null);
      setPhase("auto-verifying");
      try {
        await verifyEmailCode(
          { email: queryEmail, code: queryCode },
          controller.signal,
        );
        if (!active) {
          return;
        }
        setPhase("success");
        setSecondsLeft(VERIFY_EMAIL_REDIRECT_SECONDS);
      } catch (cause) {
        if (!active || isRequestCancelled(cause)) {
          return;
        }
        setPhase("error");
        setError(toUserFacingError(cause));
        setSecondsLeft(VERIFY_EMAIL_REDIRECT_SECONDS);
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [queryEmail, queryCode]);

  useEffect(() => {
    if (phase !== "success" && phase !== "error") {
      return;
    }

    const redirectOnSuccess = phase === "success";
    setSecondsLeft(VERIFY_EMAIL_REDIRECT_SECONDS);

    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(timer);
          if (redirectOnSuccess) {
            navigate(loginAfterVerifyPath(queryEmail), {
              state: loginAfterVerifyState(queryEmail),
              replace: true,
            });
          } else {
            navigate(loginAfterErrorPath(queryEmail), { replace: true });
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, navigate, queryEmail]);

  async function onResend() {
    if (!queryEmail) {
      setError("Missing email address.");
      return;
    }
    setResendMessage(null);
    setError(null);
    setResending(true);
    try {
      const result = await resendVerificationEmail({ email: queryEmail });
      setResendMessage(result.message);
    } catch (cause) {
      if (!isRequestCancelled(cause)) {
        setError(toUserFacingError(cause));
      }
    } finally {
      setResending(false);
    }
  }

  if (phase === "auto-verifying") {
    return (
      <AuthFormCard back={{ to: "/login", label: "Back to sign in" }}>
        <div className="flex flex-col items-center py-6 text-center">
          <Loader2
            className="mb-6 size-12 animate-spin text-primary"
            aria-hidden
          />
          <h2 className="text-2xl font-semibold tracking-tight">Verifying…</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Hang tight while we confirm your email.
          </p>
        </div>
      </AuthFormCard>
    );
  }

  if (phase === "success") {
    return (
      <AuthFormCard back={{ to: "/login", label: "Back to sign in" }}>
        <div className="flex flex-col items-center text-center">
          <AuthHeaderIcon icon={Check} className="mb-6 border-primary/40" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Your email is verified
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            You&apos;re all set - you can sign in now.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Redirecting to sign in in {secondsLeft}s…
          </p>
          <Button
            asChild
            className="helio-btn-primary mt-8 h-11 border-0 font-semibold text-primary-foreground"
          >
            <Link
              to={loginAfterVerifyPath(queryEmail)}
              state={loginAfterVerifyState(queryEmail)}
              replace
            >
              Go to sign in now
            </Link>
          </Button>
        </div>
      </AuthFormCard>
    );
  }

  if (phase === "error") {
    return (
      <AuthFormCard back={{ to: "/login", label: "Back to sign in" }}>
        <div className="flex flex-col items-center text-center">
          <AuthHeaderIcon icon={X} className="mb-6 border-destructive/40" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Verification failed
          </h2>
          <p className="mt-3 text-sm text-destructive" role="alert">
            {error ?? "This link is invalid or expired."}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Redirecting to sign in in {secondsLeft}s…
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link to={loginAfterErrorPath(queryEmail)} replace>
              Go to sign in now
            </Link>
          </Button>
          {queryEmail ? (
            <Button
              type="button"
              className="helio-btn-primary mt-8 h-11 border-0 font-semibold text-primary-foreground"
              onClick={() => {
                setPhase("check-email");
                setError(null);
                void onResend();
              }}
            >
              Resend verification email
            </Button>
          ) : null}
        </div>
      </AuthFormCard>
    );
  }

  return (
    <AuthFormCard back={{ to: "/login", label: "Back to sign in" }}>
      <AuthHeaderIcon icon={Mail} />
      <div className="mb-7 space-y-2 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">
          Check your email
        </h2>
        <p className="text-sm text-muted-foreground">
          {queryEmail ? (
            <>
              We sent a verification link to{" "}
              <span className="font-medium text-foreground">
                {maskEmail(queryEmail)}
              </span>
              . Open the link in your email to continue.
            </>
          ) : (
            <>
              Open the verification link we sent to your email. If you just
              signed up,{" "}
              <Link
                to="/signup"
                className="text-primary underline underline-offset-2"
              >
                try signing up again
              </Link>
              .
            </>
          )}
        </p>
      </div>

      {error ? (
        <p className="mb-4 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {resendMessage ? (
        <p className="mb-4 text-sm text-muted-foreground" role="status">
          {resendMessage}
        </p>
      ) : null}

      {queryEmail && !queryCode ? (
        <div className="space-y-3 text-center">
          <p className="text-sm text-muted-foreground">
            Didn&apos;t receive the email?
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={resending}
            onClick={() => void onResend()}
          >
            {resending ? "Sending…" : "Resend verification email"}
          </Button>
        </div>
      ) : null}
    </AuthFormCard>
  );
}