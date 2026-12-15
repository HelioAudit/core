import type {
  ResetPasswordRequest,
  ResetPasswordResponse,
} from "@/lib/api/auth/types";
import { requestJson } from "@/lib/api/http-client";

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