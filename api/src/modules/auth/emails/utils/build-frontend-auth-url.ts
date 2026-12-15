import { AUTH_EMAIL_ROUTES } from "../constants/auth-email.routes";
import { requireFrontendBaseUrl } from "../../common/utils/auth-config.util";

type AuthQueryParams = Record<string, string>;

function appendQuery(path: string, params: AuthQueryParams): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value) {
            search.set(key, value);
        }
    }
    const query = search.toString();
    return query ? `${path}?${query}` : path;
}

/** Build a console URL for auth flows (verify email, reset password). */
export function buildFrontendAuthUrl(
    route: (typeof AUTH_EMAIL_ROUTES)[keyof typeof AUTH_EMAIL_ROUTES],
    params: AuthQueryParams,
): string {
    const base = requireFrontendBaseUrl();
    return `${base}${appendQuery(route, params)}`;
}

export function buildInviteUrl(inviteToken: string): string {
    const base = requireFrontendBaseUrl();
    return `${base}/invites/${inviteToken}`;
}

export function buildVerifyEmailUrl(email: string, code: string): string {
    return buildFrontendAuthUrl(AUTH_EMAIL_ROUTES.VERIFY_EMAIL, {
        email,
        code,
    });
}

export function buildResetPasswordUrl(email: string, code: string): string {
    return buildFrontendAuthUrl(AUTH_EMAIL_ROUTES.RESET_PASSWORD, {
        email,
        code,
    });
}