import type { GitProvider } from "@/mocks/types"

export type GitProviderBrand = {
  id: GitProvider
  label: string
  /** Example clone URL shown in connect flows */
  exampleUrl: string
  /** Tint behind logo on picker tiles */
  tileClass: string
  /** Icon color suffix for simpleicons (hex without #) */
  iconColor: string
  /** Local asset path when set; otherwise simpleicons slug */
  iconSrc?: string
  simpleIconSlug?: string
}

export const GIT_PROVIDER_BRANDS: GitProviderBrand[] = [
  {
    id: "github",
    label: "GitHub",
    exampleUrl: "https://github.com/acme/new-service",
    tileClass: "bg-[#24292f] dark:bg-[#0d1117]",
    iconColor: "ffffff",
    simpleIconSlug: "github",
  },
  {
    id: "gitlab",
    label: "GitLab",
    exampleUrl: "https://gitlab.com/acme/new-service",
    tileClass: "bg-[#FC6D26]/15",
    iconColor: "FC6D26",
    simpleIconSlug: "gitlab",
  },
  {
    id: "bitbucket",
    label: "Bitbucket",
    exampleUrl: "https://bitbucket.org/acme/new-service",
    tileClass: "bg-[#2684FF]/15",
    iconColor: "2684FF",
    simpleIconSlug: "bitbucket",
  },
  {
    id: "azure_devops",
    label: "Azure DevOps",
    exampleUrl: "https://dev.azure.com/acme/project/_git/new-service",
    tileClass: "bg-[#0078D7]/15",
    iconColor: "0078D7",
    iconSrc: "/brand/azuredevops.svg",
  },
]

export function gitProviderBrand(provider: GitProvider) {
  return GIT_PROVIDER_BRANDS.find((b) => b.id === provider) ?? GIT_PROVIDER_BRANDS[0]
}

export function gitProviderIconSrc(
  provider: GitProvider,
  options?: { mono?: boolean }
) {
  const brand = gitProviderBrand(provider)
  if (brand.iconSrc) return brand.iconSrc
  const slug = brand.simpleIconSlug ?? provider
  if (provider === "github" && !options?.mono) {
    return `https://cdn.simpleicons.org/${slug}/${brand.iconColor}`
  }
  return `https://cdn.simpleicons.org/${slug}/${brand.iconColor}`
}

/** GitHub logo: use light glyph on dark tiles, dark glyph on light UI chips */
export function gitProviderIconSrcThemed(
  provider: GitProvider,
  resolvedDark: boolean
) {
  if (provider === "github") {
    return resolvedDark
      ? "https://cdn.simpleicons.org/github/ffffff"
      : "https://cdn.simpleicons.org/github/181717"
  }
  return gitProviderIconSrc(provider)
}