import { getFrontendBaseUrl } from "../../common/utils/auth-config.util";
import { AUTH_EMAIL_BRAND } from "../constants/email.constants";
import { renderEmailBrandLogos } from "../utils/email-html.util";
import { escapeHtml } from "../utils/escape-html.util";

export type EmailDetailRow = {
    label: string;
    value: string;
};

export type TransactionalEmailContent = {
    /** Inbox preview (hidden in body). */
    preheader: string;
    /** H1 inside card. */
    title: string;
    recipientName?: string | null;
    /** Plain sentences; each becomes a paragraph (HTML-escaped). */
    paragraphs: string[];
    ctaLabel: string;
    ctaUrl: string;
    ctaHint?: string;
    /** Plain-text part only (full URL). HTML uses ctaLabel as link text, not the raw URL. */
    fallbackUrl: string;
    expiryNote?: string;
    details?: EmailDetailRow[];
    /** Wider card (welcome-style). Default 560. */
    maxWidth?: 560 | 600;
};

export type RenderedEmail = {
    html: string;
    text: string;
};

function brandHomeUrl(): string {
    return getFrontendBaseUrl() || AUTH_EMAIL_BRAND.marketingSiteFallback;
}

function renderDetailsCard(rows: EmailDetailRow[]): string {
    const cells = rows
        .map(
            (row) => `
              <tr>
                <td style="padding:6px 0 10px 0;vertical-align:top;width:38%;font-size:13px;line-height:1.5;color:${AUTH_EMAIL_BRAND.colors.muted};font-family:${AUTH_EMAIL_BRAND.fontStack};">
                  ${escapeHtml(row.label)}
                </td>
                <td style="padding:6px 0 10px 0;vertical-align:top;font-size:14px;line-height:1.5;font-weight:600;color:#0f172a;font-family:${AUTH_EMAIL_BRAND.fontStack};">
                  ${escapeHtml(row.value)}
                </td>
              </tr>`,
        )
        .join("");

    return `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0 8px 0;background-color:${AUTH_EMAIL_BRAND.colors.detailBg};border:1px solid ${AUTH_EMAIL_BRAND.colors.border};border-radius:12px;">
        <tr>
          <td style="padding:18px 20px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
              ${cells}
            </table>
          </td>
        </tr>
      </table>`;
}

function renderBodyHtml(content: TransactionalEmailContent): string {
    const greeting =
        content.recipientName?.trim()
            ? `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:${AUTH_EMAIL_BRAND.colors.bodyStrong};font-family:${AUTH_EMAIL_BRAND.fontStack};">Hi ${escapeHtml(content.recipientName.trim())},</p>`
            : "";

    const paragraphs = content.paragraphs
        .map(
            (p) =>
                `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.65;color:${AUTH_EMAIL_BRAND.colors.body};font-family:${AUTH_EMAIL_BRAND.fontStack};">${escapeHtml(p)}</p>`,
        )
        .join("");

    const details = content.details?.length
        ? renderDetailsCard(content.details)
        : "";

    const safeUrl = escapeHtml(content.ctaUrl);
    const ctaHint = content.ctaHint
        ? `<p style="margin:8px auto 0 auto;max-width:400px;text-align:center;font-size:13px;line-height:1.5;color:${AUTH_EMAIL_BRAND.colors.muted};font-family:${AUTH_EMAIL_BRAND.fontStack};">${escapeHtml(content.ctaHint)}</p>`
        : "";

    const expiry = content.expiryNote
        ? `<p style="margin:0;font-size:13px;line-height:1.55;color:${AUTH_EMAIL_BRAND.colors.muted};font-family:${AUTH_EMAIL_BRAND.fontStack};">${escapeHtml(content.expiryNote)}</p>`
        : `<p style="margin:0;font-size:13px;line-height:1.55;color:${AUTH_EMAIL_BRAND.colors.muted};font-family:${AUTH_EMAIL_BRAND.fontStack};">If you did not request this, you can safely ignore this email.</p>`;

    return `
        ${greeting}
        ${paragraphs}
        ${details}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:28px auto 8px auto;">
          <tr>
            <td align="center">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="border-radius:10px;background-color:${AUTH_EMAIL_BRAND.colors.accent};">
                    <a href="${safeUrl}" target="_blank" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:600;line-height:1.25;color:${AUTH_EMAIL_BRAND.colors.ctaText};text-decoration:none;font-family:${AUTH_EMAIL_BRAND.fontStack};">${escapeHtml(content.ctaLabel)}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        ${ctaHint}
        <p style="margin:20px 0 0 0;font-size:12px;line-height:1.55;text-align:center;color:${AUTH_EMAIL_BRAND.colors.muted};font-family:${AUTH_EMAIL_BRAND.fontStack};">
          If the button doesn&apos;t work,
          <a href="${safeUrl}" target="_blank" style="color:${AUTH_EMAIL_BRAND.colors.accent};font-weight:600;text-decoration:underline;">${escapeHtml(content.ctaLabel)}</a>.
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:28px;padding-top:20px;border-top:1px solid ${AUTH_EMAIL_BRAND.colors.border};">
          <tr>
            <td>${expiry}</td>
          </tr>
        </table>`;
}

function renderPlainText(content: TransactionalEmailContent): string {
    const lines: string[] = [content.title, ""];
    if (content.recipientName?.trim()) {
        lines.push(`Hi ${content.recipientName.trim()},`, "");
    }
    for (const p of content.paragraphs) {
        lines.push(p, "");
    }
    if (content.details?.length) {
        for (const row of content.details) {
            lines.push(`${row.label}: ${row.value}`);
        }
        lines.push("");
    }
    lines.push(content.ctaLabel, content.fallbackUrl, "");
    if (content.expiryNote) {
        lines.push(content.expiryNote, "");
    }
    lines.push(
        `Sent by ${AUTH_EMAIL_BRAND.name}. If you did not request this email, you can safely ignore it.`,
    );
    return lines.join("\n");
}

export function renderTransactionalEmail(
    content: TransactionalEmailContent,
): RenderedEmail {
    const homeUrl = brandHomeUrl();
    const maxWidth = content.maxWidth ?? 560;
    const preheader = escapeHtml(content.preheader);
    const title = escapeHtml(content.title);
    const bodyInner = renderBodyHtml(content);
    const logoCell = renderEmailBrandLogos(homeUrl);

    const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${title}</title>
  <!--[if !mso]><!-->
  <style type="text/css">
    @media (prefers-color-scheme: dark) {
      .email-outer { background-color: #0f172a !important; }
      .email-card { background-color: #111827 !important; border-color: #1e293b !important; }
      .email-header { background-color: ${AUTH_EMAIL_BRAND.colors.headerDark} !important; border-bottom-color: #1e293b !important; }
      .email-tagline { color: #94a3b8 !important; }
      .email-h1 { color: #f8fafc !important; }
      .logo-light { display: none !important; }
      .logo-dark { display: block !important; }
    }
    .logo-dark { display: none; }
  </style>
  <!--<![endif]-->
</head>
<body style="margin:0;padding:0;background-color:${AUTH_EMAIL_BRAND.colors.outerBg};" class="email-outer">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;opacity:0;color:transparent;">${preheader}</div>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:${AUTH_EMAIL_BRAND.colors.outerBg};" class="email-outer">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:${maxWidth}px;background-color:${AUTH_EMAIL_BRAND.colors.cardBg};border:1px solid ${AUTH_EMAIL_BRAND.colors.cardBorder};border-radius:16px;box-shadow:0 12px 40px rgba(15,23,42,0.06);" class="email-card">
          <tr>
            <td style="height:4px;background-color:${AUTH_EMAIL_BRAND.colors.accent};border-radius:16px 16px 0 0;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="email-header" style="padding:22px 28px;background-color:#ffffff;border-bottom:1px solid ${AUTH_EMAIL_BRAND.colors.border};">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="left" valign="middle" style="width:55%;">
                    ${logoCell}
                  </td>
                  <td align="right" valign="middle" style="width:45%;">
                    <p class="email-tagline" style="margin:0;font-size:12px;line-height:1.4;color:${AUTH_EMAIL_BRAND.colors.muted};font-family:${AUTH_EMAIL_BRAND.fontStack};">${escapeHtml(AUTH_EMAIL_BRAND.tagline)}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 28px 32px 28px;">
              <h1 class="email-h1" style="margin:0 0 20px 0;font-size:25px;font-weight:700;line-height:1.25;letter-spacing:-0.02em;color:${AUTH_EMAIL_BRAND.colors.heading};font-family:${AUTH_EMAIL_BRAND.fontStack};">${title}</h1>
              ${bodyInner}
            </td>
          </tr>
        </table>
        <p style="margin:24px auto 0 auto;max-width:${maxWidth}px;text-align:center;font-size:12px;line-height:1.6;color:${AUTH_EMAIL_BRAND.colors.hint};font-family:${AUTH_EMAIL_BRAND.fontStack};">
          Sent by ${escapeHtml(AUTH_EMAIL_BRAND.name)}. If you did not request this email, you can safely ignore it.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

    return {
        html,
        text: renderPlainText(content),
    };
}