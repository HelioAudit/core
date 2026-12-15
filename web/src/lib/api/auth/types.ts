import type { USER_CODE_TYPES } from "@/lib/api/auth/constants";

export type SigninRequest = {
  email: string;
  password: string;
};

export type SigninResponse = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
};

export type SignupRequest = {
  name: string;
  email: string;
  password: string;
  organizationName: string;
};

export type SignupResponse = {
  message: string;
  userId: string;
  organizationId: string;
  requiresEmailVerification: boolean;
};

export type VerifyCodeRequest = {
  email: string;
  code: string;
  type?: (typeof USER_CODE_TYPES)["EMAIL_VERIFICATION"];
};

export type VerifyCodeResponse = {
  message: string;
};

export type ResendVerificationRequest = {
  email: string;
};

export type ResendVerificationResponse = {
  message: string;
};

export type ForgotPasswordRequest = {
  email: string;
};

export type ForgotPasswordResponse = {
  message: string;
};

export type ResetPasswordRequest = {
  email: string;
  code: string;
  newPassword: string;
};

export type ResetPasswordResponse = {
  message: string;
};

export type LoginLocationState = {
  verified?: boolean;
  email?: string;
  message?: string;
};