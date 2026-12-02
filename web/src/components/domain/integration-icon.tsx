import { useTheme } from "@/components/theme-provider"
import {
  integrationIconSrcThemed,
  integrationTileClass,
} from "@/lib/integration-brand"
import type { IntegrationProvider } from "@/mocks/types"
import { cn } from "@/lib/utils"

type IntegrationIconProps = {
  provider: IntegrationProvider
  size?: "sm" | "md" | "lg"
  showTile?: boolean
  className?: string
}

const SIZE = {
  sm: { tile: "size-7", img: "size-4" },
  md: { tile: "size-9", img: "size-5" },
  lg: { tile: "size-11", img: "size-6" },
} as const

export function IntegrationIcon({
  provider,
  size = "sm",
  showTile = false,
  className,
}: IntegrationIconProps) {
  const { theme } = useTheme()
  const resolvedDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  const src = integrationIconSrcThemed(provider, resolvedDark)
  const dim = SIZE[size]

  const img = (
    <img
      src={src}
      alt=""
      aria-hidden
      className={cn(dim.img, "object-contain", !showTile && className)}
      width={24}
      height={24}
      loading="lazy"
      decoding="async"
    />
  )

  if (!showTile) return img

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md",
        dim.tile,
        integrationTileClass(provider),
        className
      )}
    >
      {img}
    </span>
  )
}
