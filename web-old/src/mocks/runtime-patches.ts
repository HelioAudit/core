import type { AiPlan } from "@/mocks/ai-plans"
import type { PentestEngagement } from "@/mocks/pentest"
import type {
  FindingStatus,
  IntegrationProvider,
  IntegrationStatus,
  Membership,
  Repository,
  ScanReport,
  SecurityReport,
} from "@/mocks/types"

const PATCHES_KEY = "helio_mock_patches_v1"

export type RuntimePatches = {
  findingStatuses: Partial<Record<string, FindingStatus>>
  integrationStatuses: Partial<Record<IntegrationProvider, IntegrationStatus>>
  integrationConnectedAt: Partial<Record<IntegrationProvider, string>>
  extraMembers: Membership[]
  extraRepos: Repository[]
  extraScans: ScanReport[]
  extraReports: SecurityReport[]
  extraAiPlans: AiPlan[]
  extraPentestEngagements: PentestEngagement[]
  profile: { name: string; email: string } | null
  workspace: { name: string; slug: string } | null
  searchQuery: string
}

export const emptyPatches = (): RuntimePatches => ({
  findingStatuses: {},
  integrationStatuses: {},
  integrationConnectedAt: {},
  extraMembers: [],
  extraRepos: [],
  extraScans: [],
  extraReports: [],
  extraAiPlans: [],
  extraPentestEngagements: [],
  profile: null,
  workspace: null,
  searchQuery: "",
})

let patches = loadPatches()
let patchVersion = 0
const listeners = new Set<() => void>()

function loadPatches(): RuntimePatches {
  try {
    const raw = localStorage.getItem(PATCHES_KEY)
    if (!raw) return emptyPatches()
    return { ...emptyPatches(), ...JSON.parse(raw) }
  } catch {
    return emptyPatches()
  }
}

function persist(next: RuntimePatches) {
  localStorage.setItem(PATCHES_KEY, JSON.stringify(next))
}

export function getPatches() {
  return patches
}

export function updatePatches(
  updater: (current: RuntimePatches) => RuntimePatches
) {
  patches = updater(patches)
  patchVersion += 1
  persist(patches)
  listeners.forEach((listener) => listener())
}

export function resetPatches() {
  patches = emptyPatches()
  patchVersion += 1
  persist(patches)
  listeners.forEach((listener) => listener())
}

export function getPatchesVersion() {
  return patchVersion
}

export function subscribePatches(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
