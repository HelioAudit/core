/**
 * Auth REST endpoints - all use Axios via `@/lib/api/api-client`.
 */
import { USER_CODE_TYPES } from "@/lib/api/auth/constants";
import type {
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResendVerificationRequest,
  ResendVerificationResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  SigninRequest,
  SigninResponse,
  SignupRequest,
  SignupResponse,
  VerifyCodeRequest,
  VerifyCodeResponse,
} from "@/lib/api/auth/types";
import { requestJson } from "@/lib/api/api-client";

export async function signin(
  payload: SigninRequest,
  signal?: AbortSignal,
): Promise<SigninResponse> {
  return requestJson<SigninResponse>("/api/v1/auth/signin", {
    method: "POST",
    body: {
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    },
    signal,
  });
}

export async function signup(
  payload: SignupRequest,
  signal?: AbortSignal,
): Promise<SignupResponse> {
  return requestJson<SignupResponse>("/api/v1/auth/signup", {
    method: "POST",
    body: {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      organizationName: payload.organizationName.trim(),
    },
    signal,
  });
}

export async function requestPasswordReset(
  payload: ForgotPasswordRequest,
  signal?: AbortSignal,
): Promise<ForgotPasswordResponse> {
  return requestJson<ForgotPasswordResponse>("/api/v1/auth/forgot-password", {
    method: "POST",
    body: { email: payload.email.trim().toLowerCase() },
    signal,
  });
}

export async function resetPassword(
  payload: ResetPasswordRequest,
  signal?: AbortSignal,
): Promise<ResetPasswordResponse> {
  return requestJson<ResetPasswordResponse>("/api/v1/auth/reset-password", {
    method: "POST",
    body: {
      email: payload.email.trim().toLowerCase(),
      code: payload.code.trim(),
      newPassword: payload.newPassword,
    },
    signal,
  });
}

export async function verifyEmailCode(
  payload: VerifyCodeRequest,
  signal?: AbortSignal,
): Promise<VerifyCodeResponse> {
  return requestJson<VerifyCodeResponse>("/api/v1/auth/verify-code", {
    method: "POST",
    body: {
      email: payload.email.trim().toLowerCase(),
      code: payload.code,
      type: payload.type ?? USER_CODE_TYPES.EMAIL_VERIFICATION,
    },
    signal,
  });
}

export async function resendVerificationEmail(
  payload: ResendVerificationRequest,
  signal?: AbortSignal,
): Promise<ResendVerificationResponse> {
  return requestJson<ResendVerificationResponse>(
    "/api/v1/auth/resend-verification",
    {
      method: "POST",
      body: { email: payload.email.trim().toLowerCase() },
      signal,
    },
  );
}