/**
 * Constants for the role descriptions.
 */
export const ROLE_DESCRIPTIONS = {
    OWNER: "Organization owner",
    ADMIN: "Manage team, invites, and organization settings",
    MEMBER: "Use HelioAudit features for the workspace",
} as const;

/**
 * Constants for the auth messages.
 */
export const AUTH_MESSAGES = {
    INVALID_CREDENTIALS: "Invalid email or password.",
    EMAIL_NOT_VERIFIED: "Verify your email before signing in.",
    GENERIC_RESET_SENT:
        "If an account exists for that email, you will receive a message shortly.",
    INVALID_OR_EXPIRED_CODE: "Invalid or expired verification code.",
    SESSION_INVALID: "Session is invalid or expired.",
    FORBIDDEN: "You do not have permission to perform this action.",
} as const;