import type { SigninRequest, SigninResponse } from "@/lib/api/auth/types";
import { requestJson } from "@/lib/api/http-client";

function normalizeSigninPayload(payload: SigninRequest): SigninRequest {
  return {
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
  };
}

export async function signin(
  payload: SigninRequest,
  signal?: AbortSignal,
): Promise<SigninResponse> {
  return requestJson<SigninResponse>("/api/v1/auth/signin", {
    method: "POST",
    body: normalizeSigninPayload(payload),
    signal,
  });
}