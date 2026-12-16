import { Check } from "lucide-react"

import { GIT_PROVIDER_BRANDS, gitProviderIconSrc } from "@/lib/git-provider-brand"
import type { GitProvider } from "@/mocks/types"
import { cn } from "@/lib/utils"

type GitProviderPickerProps = {
  value: GitProvider
  onChange: (provider: GitProvider) => void
  className?: string
}

export function GitProviderPicker({
  value,
  onChange,
  className,
}: GitProviderPickerProps) {
  return (
    <div
      className={cn("grid grid-cols-2 gap-2 sm:grid-cols-4", className)}
      role="radiogroup"
      aria-label="Git provider"
    >
      {GIT_PROVIDER_BRANDS.map((brand) => {
        const selected = value === brand.id
        const iconSrc =
          brand.iconSrc ?? gitProviderIconSrc(brand.id, { mono: brand.id === "github" })

        return (
          <button
            key={brand.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={cn(
              "relative flex cursor-pointer flex-col items-center gap-2.5 rounded-xl border border-border/80 bg-card/60 p-3 text-center transition-all",
              "hover:border-primary/40 hover:bg-muted/30",
              selected &&
                "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/30"
            )}
            onClick={() => onChange(brand.id)}
          >
            {selected ? (
              <span className="absolute top-2 right-2 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-2.5" strokeWidth={3} />
              </span>
            ) : null}
            <span
              className={cn(
                "flex size-12 items-center justify-center rounded-lg",
                brand.tileClass
              )}
            >
              <img
                src={iconSrc}
                alt=""
                className="size-7 object-contain"
                width={28}
                height={28}
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="text-sm font-medium leading-tight">{brand.label}</span>
          </button>
        )
      })}
    </div>
  )
}