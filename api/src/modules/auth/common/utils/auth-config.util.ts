/**
 * When false, signup skips verification email and sign-in does not require emailVerified.
 * Default: true (verification required).
 */
export function isEmailVerificationRequired(): boolean {
    const raw = process.env.AUTH_EMAIL_VERIFICATION_REQUIRED?.trim().toLowerCase();
    if (raw === "false" || raw === "0" || raw === "off") {
        return false;
    }
    return true;
}

/** Web app origin for verify / reset / invite links and email logo (`APP_URL`). */
export function getFrontendBaseUrl(): string {
    const base = process.env.APP_URL?.trim() ?? "";
    return base.replace(/\/$/, "");
}

const FRONTEND_BASE_URL_ENV_HINT =
    "Set APP_URL to the web console origin so emails include verification, reset, invite links, and /brand logo assets.";

/** @throws Error when the console URL is not configured */
export function requireFrontendBaseUrl(): string {
    const base = getFrontendBaseUrl();
    if (!base) {
        throw new Error(FRONTEND_BASE_URL_ENV_HINT);
    }
    return base;
}