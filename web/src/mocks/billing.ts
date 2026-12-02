import type { BillingPlan } from "@/mocks/types"

export const billingPlans: BillingPlan[] = [
  {
    id: "pro",
    name: "Pro",
    priceLabel: "$99/mo",
    features: [
      "5 connected repositories",
      "5 team members",
      "PDF report exports",
      "GitHub integration",
    ],
  },
  {
    id: "pro_plus",
    name: "Pro Plus",
    priceLabel: "$299/mo",
    features: [
      "25 connected repositories",
      "15 team members",
      "SBOM & compliance reporting",
      "Merge gates & multi-provider Git",
      "Slack & GitHub Actions",
    ],
    current: true,
  },
  {
    id: "custom",
    name: "Custom",
    priceLabel: "Talk to sales",
    features: [
      "Unlimited repos & seats",
      "SSO, SCIM & audit logs",
      "DAST, cloud threats & pentest credits",
    ],
  },
]