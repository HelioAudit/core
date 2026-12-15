import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { RequireSession } from "@/components/auth/require-session";
import { MarketingAuthShell } from "@/components/layout/marketing-auth-shell";
import { HomePage } from "@/features/app/home-page";
import { ForgotPasswordPage } from "@/features/auth/forgot-password-page";
import { LoginPage } from "@/features/auth/login-page";
import { PasswordResetSuccessPage } from "@/features/auth/password-reset-success-page";
import { ResetPasswordPage } from "@/features/auth/reset-password-page";
import { SignupPage } from "@/features/auth/signup-page";
import { VerifyEmailPage } from "@/features/auth/verify-email-page";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RedirectIfAuthenticated />}>
          <Route element={<MarketingAuthShell />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>
        </Route>
        <Route element={<MarketingAuthShell />}>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/password-reset/success"
            element={<PasswordResetSuccessPage />}
          />
        </Route>
        <Route element={<RequireSession />}>
          <Route path="/home" element={<HomePage />} />
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}