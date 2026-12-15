/** HelioAudit transactional email tokens (aligned with web mint theme). */
export const AUTH_EMAIL_BRAND = {
    name: "HelioAudit",
    tagline: "Security audits, built for engineering teams",
    marketingSiteFallback: "https://helioaudit.com",
    /**
     * Paste the full public R2 (or CDN) URL for each PNG — not a folder, one URL per file.
     * In Cloudflare R2: open the object → copy "Public bucket URL" / pub-*.r2.dev link to that file.
     * Test in the browser: the URL should show only the image.
     */
    LOGO_FOR_LIGHT_BG_URL:
        "https://pub-ea3dcdc24321415c8d583fb21c1b75b0.r2.dev/brand/logo-word-light.png",
    LOGO_FOR_DARK_BG_URL:
        "https://pub-ea3dcdc24321415c8d583fb21c1b75b0.r2.dev/brand/logo-word-dark.png",
    LOGO_WIDTH: 140,
    LOGO_HEIGHT: 43,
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