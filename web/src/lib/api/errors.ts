export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type NestErrorBody = {
  message?: string | string[];
  statusCode?: number;
  error?: string;
};

export function messageFromNestBody(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return null;
  }
  const nest = body as NestErrorBody;
  const { message } = nest;
  if (typeof message === "string" && message.length > 0) {
    return message;
  }
  if (Array.isArray(message) && message.length > 0) {
    return message.filter((part) => typeof part === "string").join(" ");
  }
  return null;
}

export function readApiErrorMessageFromStatus(
  status: number,
  body: unknown,
): string {
  const fallback =
    status === 0
      ? "Unable to reach the server. Check your connection and try again."
      : `Request failed (${status}).`;
  return messageFromNestBody(body) ?? fallback;
}

export function isRequestCancelled(error: unknown): boolean {
  if (error instanceof DOMException && error.name === "AbortError") {
    return true;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: string }).code === "ERR_CANCELED"
  ) {
    return true;
  }
  return false;
}

export function toUserFacingError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (isRequestCancelled(error)) {
    return "Request was cancelled.";
  }
  if (error instanceof TypeError) {
    return "Unable to reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}