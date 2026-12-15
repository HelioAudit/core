import { AUTH_EMAIL_BRAND } from "../constants/email.constants";
import { escapeHtml } from "./escape-html.util";

/** Fixed CDN wordmarks for the shared email header (light + dark). */
export function renderEmailBrandLogos(homeUrl: string): string {
    const safeHome = escapeHtml(homeUrl);
    const safeName = escapeHtml(AUTH_EMAIL_BRAND.name);
    const safeLight = escapeHtml(AUTH_EMAIL_BRAND.LOGO_FOR_LIGHT_BG_URL);
    const safeDark = escapeHtml(AUTH_EMAIL_BRAND.LOGO_FOR_DARK_BG_URL);
    const w = AUTH_EMAIL_BRAND.LOGO_WIDTH;
    const h = AUTH_EMAIL_BRAND.LOGO_HEIGHT;

    return `<a href="${safeHome}" target="_blank" style="text-decoration:none;">
      <img src="${safeLight}" width="${w}" height="${h}" alt="${safeName}" class="logo-light" style="display:block;border:0;outline:none;text-decoration:none;height:auto;max-width:${w}px;width:${w}px;" />
      <img src="${safeDark}" width="${w}" height="${h}" alt="${safeName}" class="logo-dark" style="display:none;border:0;outline:none;text-decoration:none;height:auto;max-width:${w}px;width:${w}px;" />
    </a>`;
}