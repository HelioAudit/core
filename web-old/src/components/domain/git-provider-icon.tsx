import { useTheme } from "@/components/theme-provider"
import {
  gitProviderBrand,
  gitProviderIconSrcThemed,
} from "@/lib/git-provider-brand"
import { providerLabels } from "@/lib/provider-labels"
import type { GitProvider } from "@/mocks/types"
import { cn } from "@/lib/utils"

type GitProviderIconProps = {
  provider: GitProvider
  size?: "sm" | "md" | "lg"
  showTile?: boolean
  className?: string
}

const SIZE = {
  sm: { tile: "size-7", img: "size-4" },
  md: { tile: "size-9", img: "size-5" },
  lg: { tile: "size-11", img: "size-6" },
} as const

export function GitProviderIcon({
  provider,
  size = "sm",
  showTile = false,
  className,
}: GitProviderIconProps) {
  const { theme } = useTheme()
  const resolvedDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  const brand = gitProviderBrand(provider)
  const src = gitProviderIconSrcThemed(provider, resolvedDark)
  const label = providerLabels[provider]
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
        brand.tileClass,
        className
      )}
    >
      {img}
    </span>
  )
}

export function GitProviderLabel({
  provider,
  className,
}: {
  provider: GitProvider
  className?: string
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <GitProviderIcon provider={provider} size="sm" showTile />
      <span>{providerLabels[provider]}</span>
    </span>
  )
}