/**
 * Constants for the auth module.
 * System roles constants.
 * User code types constants.
 */
export const SYSTEM_ROLES = {
    OWNER: "Owner",
    ADMIN: "Admin",
    MEMBER: "Member",
} as const;

/**
 * Type for the system role name.
 */
export type SystemRoleName =
    (typeof SYSTEM_ROLES)[keyof typeof SYSTEM_ROLES];

/**
 * Constants for the user code types.
 */
export const USER_CODE_TYPES = {
    EMAIL_VERIFICATION: "EMAIL_VERIFICATION",
    PASSWORD_RESET: "PASSWORD_RESET",
} as const;

/**
 * Constants for the bcrypt salt rounds.
 */
export const BCRYPT_SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS ?? 12);

/**
 * Constants for the access token expires in.
 */
export const ACCESS_TOKEN_EXPIRES_IN =
    process.env.JWT_ACCESS_EXPIRES_IN ?? "15m";
/**
 * Constants for the refresh token expires in.
 */
export const REFRESH_TOKEN_EXPIRES_IN =
    process.env.JWT_REFRESH_EXPIRES_IN ?? "50m";
/**
 * Constants for the code expires in minutes.
 */
export const CODE_EXPIRES_MINUTES = 15;
export const MAX_CODE_ATTEMPTS = 5;
export const INVITE_EXPIRES_DAYS = 7;