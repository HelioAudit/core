/** HelioAudit transactional email tokens (aligned with web mint theme). */
export const AUTH_EMAIL_BRAND = {
    name: "HelioAudit",
    tagline: "Security audits, built for engineering teams",
    marketingSiteFallback: "https://helioaudit.com",
    /** Same path as `web/public` → served at `APP_URL` + this path after deploy. */
    LOGO_PUBLIC_PATH: "/brand/helioaudit-logo.png",
    /** Display size in the email header (intrinsic asset is larger on web). */
    LOGO_WIDTH: 140,
    LOGO_HEIGHT: 40,
    colors: {
        accent: "#00c47f",
        accentBright: "#00f5a0",
        accentSoft: "#ecfdf5",
        accentSoftBorder: "#a7f3d0",
        ctaText: "#060708",
        heading: "#0b1a33",
        body: "#475569",
        bodyStrong: "#334155",
        muted: "#64748b",
        hint: "#94a3b8",
        border: "#e2e8f0",
        outerBg: "#eef2f7",
        cardBg: "#ffffff",
        cardBorder: "#dbe3ef",
        detailBg: "#f8fafc",
        headerDark: "#060708",
    },
    fontStack:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
} as const;