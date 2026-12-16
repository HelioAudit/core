import { useCallback, useMemo, useSyncExternalStore } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { useAuth } from "@/providers/auth-provider"
import * as mockApi from "@/mocks"
import {
  subscribePatches,
  updatePatches,
  getPatchesVersion,
} from "@/mocks/runtime-patches"
import {
  computeSecurityScore,
  normalizeGithubScanUrl,
  normalizeRepositoryFullName,
  parseGithubRepoUrl,
  streamScanRepository,
} from "@/lib/scanner"
import type { ScanProgressEvent } from "@/lib/scanner/types"
import { copyPlanMarkdown, downloadPlanMarkdown } from "@/lib/planning/export-plan-md"
import { downloadSecurityReport } from "@/lib/reports/export"
import { reportKindLabel } from "@/lib/reports/catalog"
import type {
  FindingStatus,
  GitProvider,
  IntegrationProvider,
  IntegrationStatus,
  Membership,
  ReportFormat,
  ReportKind,
  Repository,
  Role,
  ScanReport,
} from "@/mocks/types"

function usePatchesVersion() {
  return useSyncExternalStore(
    subscribePatches,
    getPatchesVersion,
    getPatchesVersion
  )
}

export function useMockStore() {
  const patches = usePatchesVersion()
  const auth = useAuth()
  const navigate = useNavigate()

  const session = useMemo(
    () => mockApi.getSessionForAuth(auth.state),
    [auth.state, patches]
  )

  const data = useMemo(
    () => ({
      session,
      repositories: mockApi.getRepositories(),
      findings: mockApi.getFindings(),
      openFindings: mockApi.getOpenFindings(),
      scans: mockApi.getScans(),
      reports: mockApi.getReports(),
      integrations: mockApi.getIntegrations(),
      teamMembers: mockApi.getTeamMembers(),
      getRepositoryById: mockApi.getRepositoryById,
      getFindingById: mockApi.getFindingById,
      getScanById: mockApi.getScanById,
      getReportById: mockApi.getReportById,
      getIntegrationBySlug: mockApi.getIntegrationBySlug,
      getPullRequests: mockApi.getPullRequests,
      getPullRequestById: mockApi.getPullRequestById,
      getReviewCommentsForPullRequest: mockApi.getReviewCommentsForPullRequest,
      getPullRequestsForRepository: mockApi.getPullRequestsForRepository,
      getScansForRepository: mockApi.getScansForRepository,
      getFindingsForRepository: mockApi.getFindingsForRepository,
      getFindingsSummary: mockApi.getFindingsSummary,
      getWorkspaceSecurityScore: mockApi.getWorkspaceSecurityScore,
      getRecentFindings: mockApi.getRecentFindings,
      getActivity: mockApi.getActivity,
      getSbomComponents: mockApi.getSbomComponents,
      getBillingPlans: mockApi.getBillingPlans,
      getCurrentPlan: mockApi.getCurrentPlan,
      getPolicies: mockApi.getPolicies,
      getAiPlans: mockApi.getAiPlans,
      getAiPlanById: mockApi.getAiPlanById,
      getPentestEngagements: mockApi.getPentestEngagements,
      getPentestEngagementById: mockApi.getPentestEngagementById,
    }),
    [session, patches]
  )

  const updateFindingStatus = useCallback(
    (findingId: string, status: FindingStatus) => {
      updatePatches((current) => ({
        ...current,
        findingStatuses: { ...current.findingStatuses, [findingId]: status },
      }))
      toast.success(`Finding marked as ${status}`)
    },
    []
  )

  const setIntegrationStatus = useCallback(
    (slug: IntegrationProvider, status: IntegrationStatus) => {
      updatePatches((current) => ({
        ...current,
        integrationStatuses: { ...current.integrationStatuses, [slug]: status },
        integrationConnectedAt:
          status === "connected"
            ? {
                ...current.integrationConnectedAt,
                [slug]: new Date().toISOString(),
              }
            : current.integrationConnectedAt,
      }))
      toast.success(
        status === "connected" ? `${slug} connected` : `${slug} disconnected`
      )
    },
    []
  )

  const inviteMember = useCallback((input: { email: string; role: Role }) => {
    const name = input.email.split("@")[0] ?? "Teammate"
    const member: Membership = {
      id: `mem_${Date.now()}`,
      userId: `usr_${Date.now()}`,
      workspaceId: session.workspace.id,
      role: input.role,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      email: input.email,
    }
    updatePatches((current) => ({
      ...current,
      extraMembers: [...current.extraMembers, member],
    }))
    toast.success(`Invite sent to ${input.email}`)
  }, [session.workspace.id])

  const connectRepository = useCallback(
    (input: { url: string; provider: GitProvider }) => {
      const fullName =
        normalizeRepositoryFullName(input.url) || "acme/new-repo"
      const repo: Repository = {
        id: `repo_${Date.now()}`,
        workspaceId: session.workspace.id,
        provider: input.provider,
        fullName,
        defaultBranch: "main",
        language: "TypeScript",
        securityScore: 72,
        openFindings: 0,
        lastScannedAt: new Date().toISOString(),
      }
      updatePatches((current) => ({
        ...current,
        extraRepos: [...current.extraRepos, repo],
      }))
      toast.success(`Connected ${repo.fullName}`)
      navigate(`/repositories/${repo.id}`)
    },
    [navigate, session.workspace.id]
  )

  const runLiveScan = useCallback(
    async (input: {
      repoUrl: string
      repoId?: string
      branch?: string
      onProgress?: (event: ScanProgressEvent) => void
    }) => {
      const repoUrl = normalizeGithubScanUrl(input.repoUrl)
      const result = await streamScanRepository(repoUrl, input.onProgress)

      const label = parseGithubRepoUrl(repoUrl)
      const scan: ScanReport = {
        id: `scan_${Date.now()}`,
        repositoryId: input.repoId ?? `repo_live_${Date.now()}`,
        repositoryLabel: label,
        branch: input.branch,
        status: "completed",
        filesScanned: result.filesScanned,
        dependenciesScanned: result.dependenciesScanned,
        scanDurationSeconds: result.scanDurationSeconds,
        securityScore: computeSecurityScore(result.findingsSummary),
        totalFindings: result.totalFindings,
        createdAt: new Date().toISOString(),
        source: "live",
        repoUrl,
        scanners: result.scanners,
        findingsSummary: result.findingsSummary,
        liveFindings: result.findings,
      }

      updatePatches((current) => ({
        ...current,
        extraScans: [scan, ...current.extraScans],
      }))
      toast.success("Scan complete")
      navigate(`/scans/${scan.id}`)
      return scan
    },
    [navigate]
  )

  const generateAiPlan = useCallback(
    (input: {
      repositoryId: string
      initiativeType: string
      title?: string
      brief: string
    }) => {
      const repo = mockApi.getRepositoryById(input.repositoryId)
      if (!repo) {
        toast.error("Repository not found")
        return
      }
      const plan = mockApi.buildPlanFromInitiative({
        repositoryId: repo.id,
        repositoryLabel: repo.fullName,
        initiativeType:
          input.initiativeType as Parameters<
            typeof mockApi.buildPlanFromInitiative
          >[0]["initiativeType"],
        title: input.title,
        brief: input.brief,
      })
      updatePatches((current) => ({
        ...current,
        extraAiPlans: [plan, ...current.extraAiPlans],
      }))
      downloadPlanMarkdown(plan)
      toast.success("Plan saved — agent brief (.md) downloaded")
      navigate(`/planning/${plan.id}`)
    },
    [navigate]
  )

  const exportAiPlanMarkdown = useCallback((planId: string) => {
    const plan = mockApi.getAiPlanById(planId)
    if (!plan) {
      toast.error("Plan not found")
      return
    }
    downloadPlanMarkdown(plan)
    toast.success("Downloaded implementation plan (.md)")
  }, [])

  const copyAiPlanMarkdown = useCallback(async (planId: string) => {
    const plan = mockApi.getAiPlanById(planId)
    if (!plan) {
      toast.error("Plan not found")
      return
    }
    try {
      await copyPlanMarkdown(plan)
      toast.success("Copied markdown to clipboard")
    } catch {
      toast.error("Could not copy — try downloading instead")
    }
  }, [])

  const requestPentest = useCallback(
    (input: {
      target: string
      mode: "black_box" | "grey_box"
      focus: string
    }) => {
      const engagement = {
        id: `eng_${Date.now()}`,
        target: input.target,
        mode: input.mode,
        focus: input.focus,
        status: "queued" as const,
        critical: 0,
        high: 0,
        startedAt: new Date().toISOString(),
      }
      updatePatches((current) => ({
        ...current,
        extraPentestEngagements: [engagement, ...current.extraPentestEngagements],
      }))
      toast.success("Pentest scheduled — verify domain ownership to begin")
      navigate(`/pentest/${engagement.id}`)
    },
    [navigate]
  )

  const generateReport = useCallback(
    (kind: ReportKind, formats: ReportFormat[]) => {
      const report = mockApi.createGeneratedReport(
        kind,
        formats,
        session.workspace.name
      )
      updatePatches((current) => ({
        ...current,
        extraReports: [report, ...current.extraReports],
      }))
      toast.success(`${reportKindLabel(kind)} generated`)
      navigate(`/reports/${report.id}`)
    },
    [navigate, session.workspace.name]
  )

  const exportReport = useCallback(
    async (reportId: string, format: ReportFormat) => {
      const report = mockApi.getReportById(reportId)
      if (!report) {
        toast.error("Report not found")
        return
      }
      if (!report.formats.includes(format)) {
        toast.error(`${format.toUpperCase()} is not enabled for this report`)
        return
      }
      const exportPromise = downloadSecurityReport(report, format, {
        workspaceName: session.workspace.name,
        securityScore: mockApi.getWorkspaceSecurityScore(),
        severitySummary: mockApi.getFindingsSummary(),
        openFindings: mockApi.getOpenFindings(),
        sbomComponents: mockApi.getSbomComponents(),
      })
      const toastId = toast.loading(
        format === "pdf" ? "Building PDF…" : `Preparing ${format.toUpperCase()}…`
      )
      try {
        await exportPromise
        toast.success(
          format === "pdf" ? "PDF downloaded" : `${format.toUpperCase()} export ready`,
          { id: toastId }
        )
      } catch {
        toast.error("Export failed — try again", { id: toastId })
      }
    },
    [session.workspace.name]
  )

  const saveProfile = useCallback((profile: { name: string; email: string }) => {
    updatePatches((current) => ({ ...current, profile }))
    toast.success("Profile saved")
  }, [])

  const saveWorkspace = useCallback((workspace: { name: string; slug: string }) => {
    updatePatches((current) => ({ ...current, workspace }))
    auth.completeOnboarding(workspace)
    toast.success("Workspace saved")
  }, [auth])

  const setSearchQuery = useCallback((query: string) => {
    updatePatches((current) => ({ ...current, searchQuery: query }))
    if (query.trim()) {
      navigate(`/findings`)
      toast.info("Updated findings filters")
    }
  }, [navigate])

  const upgradePlan = useCallback((planName: string) => {
    toast.success(`Upgrade request received for ${planName}. We'll be in touch.`)
  }, [])

  return {
    ...data,
    actions: {
      updateFindingStatus,
      setIntegrationStatus,
      inviteMember,
      connectRepository,
      runLiveScan,
      generateReport,
      generateAiPlan,
      exportAiPlanMarkdown,
      copyAiPlanMarkdown,
      requestPentest,
      exportReport,
      saveProfile,
      saveWorkspace,
      setSearchQuery,
      upgradePlan,
    },
  }
}

export type MockStore = ReturnType<typeof useMockStore>