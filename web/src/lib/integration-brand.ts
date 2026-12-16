import {
  GIT_PROVIDER_BRANDS,
  gitProviderBrand,
  gitProviderIconSrc,
  gitProviderIconSrcThemed,
} from "@/lib/git-provider-brand"
import type { GitProvider, IntegrationProvider } from "@/mocks/types"

export type IntegrationBrand = {
  id: IntegrationProvider
  label: string
  tileClass: string
  iconColor: string
  iconSrc?: string
  simpleIconSlug?: string
}

const EXTRA_INTEGRATION_BRANDS: IntegrationBrand[] = [
  {
    id: "github_actions",
    label: "GitHub Actions",
    tileClass: "bg-[#2088FF]/15",
    iconColor: "2088FF",
    simpleIconSlug: "githubactions",
  },
  {
    id: "jenkins",
    label: "Jenkins",
    tileClass: "bg-[#D33833]/15",
    iconColor: "D33833",
    simpleIconSlug: "jenkins",
  },
  {
    id: "slack",
    label: "Slack",
    tileClass: "bg-[#4A154B]/15",
    iconColor: "4A154B",
    simpleIconSlug: "slack",
  },
  {
    id: "jira",
    label: "Jira",
    tileClass: "bg-[#2684FF]/15",
    iconColor: "2684FF",
    simpleIconSlug: "jira",
  },
  {
    id: "teams",
    label: "Microsoft Teams",
    tileClass: "bg-[#6264A7]/15",
    iconColor: "6264A7",
    simpleIconSlug: "microsoftteams",
  },
]

export const INTEGRATION_BRANDS: IntegrationBrand[] = [
  ...GIT_PROVIDER_BRANDS.map((brand) => ({
    id: brand.id as IntegrationProvider,
    label: brand.label,
    tileClass: brand.tileClass,
    iconColor: brand.iconColor,
    iconSrc: brand.iconSrc,
    simpleIconSlug: brand.simpleIconSlug,
  })),
  ...EXTRA_INTEGRATION_BRANDS,
]

const GIT_PROVIDERS = new Set<GitProvider>(
  GIT_PROVIDER_BRANDS.map((brand) => brand.id)
)

function isGitProvider(provider: IntegrationProvider): provider is GitProvider {
  return GIT_PROVIDERS.has(provider as GitProvider)
}

export function integrationBrand(provider: IntegrationProvider): IntegrationBrand {
  return (
    INTEGRATION_BRANDS.find((brand) => brand.id === provider) ??
    INTEGRATION_BRANDS[0]
  )
}

export function integrationIconSrc(provider: IntegrationProvider): string {
  if (isGitProvider(provider)) {
    return gitProviderIconSrc(provider)
  }

  const brand = integrationBrand(provider)
  if (brand.iconSrc) return brand.iconSrc
  const slug = brand.simpleIconSlug ?? provider
  return `https://cdn.simpleicons.org/${slug}/${brand.iconColor}`
}

export function integrationIconSrcThemed(
  provider: IntegrationProvider,
  resolvedDark: boolean
): string {
  if (isGitProvider(provider)) {
    return gitProviderIconSrcThemed(provider, resolvedDark)
  }
  return integrationIconSrc(provider)
}

export function integrationTileClass(provider: IntegrationProvider): string {
  if (isGitProvider(provider)) {
    return gitProviderBrand(provider).tileClass
  }
  return integrationBrand(provider).tileClass
}
