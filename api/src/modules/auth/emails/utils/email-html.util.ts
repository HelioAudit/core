import { AUTH_EMAIL_BRAND } from "../constants/email.constants";
import { escapeHtml } from "./escape-html.util";

export function buildEmailBrandLogoUrl(webAppOrigin: string): string {
    const base = webAppOrigin.replace(/\/$/, "");
    const path = AUTH_EMAIL_BRAND.LOGO_PUBLIC_PATH.startsWith("/")
        ? AUTH_EMAIL_BRAND.LOGO_PUBLIC_PATH
        : `/${AUTH_EMAIL_BRAND.LOGO_PUBLIC_PATH}`;
    return `${base}${path}`;
}

/** Wordmark from deployed web static assets (`APP_URL` + `LOGO_PUBLIC_PATH`). */
export function renderEmailBrandLogos(homeUrl: string): string {
    const safeHome = escapeHtml(homeUrl);
    const safeName = escapeHtml(AUTH_EMAIL_BRAND.name);
    const safeLogo = escapeHtml(buildEmailBrandLogoUrl(homeUrl));
    const w = AUTH_EMAIL_BRAND.LOGO_WIDTH;
    const h = AUTH_EMAIL_BRAND.LOGO_HEIGHT;

    return `<a href="${safeHome}" target="_blank" style="text-decoration:none;">
      <img src="${safeLogo}" width="${w}" height="${h}" alt="${safeName}" style="display:block;border:0;outline:none;text-decoration:none;height:auto;max-width:${w}px;width:${w}px;" />
    </a>`;
}