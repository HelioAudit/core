/** Strong password: 8+ chars with upper, lower, digit, and special character. */
export const STRONG_PASSWORD_PATTERN =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const STRONG_PASSWORD_MESSAGE =
    "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.";