import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

/** Dark UI — mint + light wordmark (trimmed export). */
const LOGO_DARK = "/brand/helioaudit-logo.png"
const LOGO_DARK_WIDTH = 215
const LOGO_DARK_HEIGHT = 61

/** Light UI — horizontal black on a large transparent canvas (same visual lockup as dark). */
const LOGO_LIGHT = "/brand/Png/logo_Horizontal%20logo%20black.png"
const LOGO_LIGHT_CANVAS_HEIGHT = 835
/** Visible artwork height — matches dark export; used for display math only. */
const LOGO_LIGHT_ARTWORK_HEIGHT = 61
const LOGO_LIGHT_ARTWORK_WIDTH = 215
const LIGHT_LOGO_SCALE = LOGO_LIGHT_CANVAS_HEIGHT / LOGO_LIGHT_ARTWORK_HEIGHT

export function HelioAuditLogo({
  className,
  height = 24,
}: {
  className?: string
  height?: number
}) {
  const { theme } = useTheme()
  const resolvedDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  const src = resolvedDark ? LOGO_DARK : LOGO_LIGHT
  const intrinsicW = resolvedDark ? LOGO_DARK_WIDTH : LOGO_LIGHT_ARTWORK_WIDTH
  const intrinsicH = resolvedDark ? LOGO_DARK_HEIGHT : LOGO_LIGHT_ARTWORK_HEIGHT
  const width = Math.round((height * intrinsicW) / intrinsicH)

  const logoImage = resolvedDark ? (
    <img
      src={src}
      alt="HelioAudit"
      width={width}
      height={height}
      className="h-auto max-w-none"
      style={{ height, width: "auto" }}
    />
  ) : (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden"
      style={{ height, width }}
    >
      <img
        src={src}
        alt="HelioAudit"
        width={width}
        height={height}
        className="max-w-none"
        style={{
          height,
          width: "auto",
          transform: `scale(${LIGHT_LOGO_SCALE})`,
          transformOrigin: "center center",
        }}
      />
    </span>
  )

  return (
    <span className={cn("flex min-w-0 items-center gap-2", className)}>
      <span className="group-data-[collapsible=icon]:hidden">{logoImage}</span>
      <span
        aria-hidden="true"
        className="hidden size-7 shrink-0 items-center justify-center rounded-md bg-primary font-mono text-xs font-semibold text-primary-foreground group-data-[collapsible=icon]:flex"
      >
        H
      </span>
    </span>
  )
}