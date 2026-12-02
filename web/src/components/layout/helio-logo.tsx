import { cn } from "@/lib/utils"

const INTRINSIC_WIDTH = 215
const INTRINSIC_HEIGHT = 61
const LOGO_PATH = "/brand/helioaudit-logo.png"

export function HelioAuditLogo({
  className,
  height = 24,
}: {
  className?: string
  height?: number
}) {
  const width = Math.round((height * INTRINSIC_WIDTH) / INTRINSIC_HEIGHT)

  return (
    <span className={cn("flex min-w-0 items-center gap-2", className)}>
      <img
        src={LOGO_PATH}
        alt=""
        width={width}
        height={height}
        className="h-auto max-w-none group-data-[collapsible=icon]:hidden"
        style={{ height, width: "auto" }}
      />
      <span
        aria-hidden="true"
        className="hidden size-7 shrink-0 items-center justify-center rounded-md bg-primary font-mono text-xs font-semibold text-primary-foreground group-data-[collapsible=icon]:flex"
      >
        H
      </span>
    </span>
  )
}
