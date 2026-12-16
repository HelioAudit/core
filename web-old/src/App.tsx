import { BrowserRouter, Navigate, Route, Routes } from "react-router"

import { AppShell } from "@/components/layout/app-shell"
import { MarketingAuthShell } from "@/components/layout/marketing-auth-shell"
import { OnboardingShell } from "@/components/layout/onboarding-shell"
import { ForgotPasswordPage } from "@/features/auth/forgot-password-page"
import { LoginPage } from "@/features/auth/login-page"
import { OnboardingPage } from "@/features/auth/onboarding-page"
import {
  GuestOnly,
  OnboardingOnly,
  RequireAuth,
  RequireOnboarding,
  RootRedirect,
} from "@/features/auth/route-guards"
import { ResetPasswordPage } from "@/features/auth/reset-password-page"
import { SignupPage } from "@/features/auth/signup-page"
import { CompliancePage } from "@/features/compliance/compliance-page"
import { SbomDetailPage } from "@/features/compliance/sbom-detail-page"
import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { FindingDetailPage } from "@/features/findings/finding-detail-page"
import { FindingsPage } from "@/features/findings/findings-page"
import { IntegrationDetailPage } from "@/features/integrations/integration-detail-page"
import { IntegrationsPage } from "@/features/integrations/integrations-page"
import { AttackSurfacePage } from "@/features/offensive/attack-surface-page"
import { CloudThreatsPage } from "@/features/offensive/cloud-threats-page"
import { DastDetailPage } from "@/features/offensive/dast-detail-page"
import { DastFindingDetailPage } from "@/features/offensive/dast-finding-detail-page"
import { DastPage } from "@/features/offensive/dast-page"
import { PentestDetailPage } from "@/features/offensive/pentest-detail-page"
import { PentestPage } from "@/features/offensive/pentest-page"
import { AiPlanDetailPage } from "@/features/planning/ai-plan-detail-page"
import { AiPlanningPage } from "@/features/planning/ai-planning-page"
import { NotFoundPage } from "@/features/not-found-page"
import { PoliciesPage } from "@/features/policies/policies-page"
import { PullRequestDetailPage } from "@/features/pull-requests/pull-request-detail-page"
import { PullRequestsPage } from "@/features/pull-requests/pull-requests-page"
import { ReportDetailPage } from "@/features/reports/report-detail-page"
import { ReportsPage } from "@/features/reports/reports-page"
import { RepositoriesPage } from "@/features/repositories/repositories-page"
import { RepositoryDetailPage } from "@/features/repositories/repository-detail-page"
import { ScanDetailPage } from "@/features/scans/scan-detail-page"
import { ScansPage } from "@/features/scans/scans-page"
import { BillingSettingsPage } from "@/features/settings/billing-settings-page"
import { NotificationsSettingsPage } from "@/features/settings/notifications-settings-page"
import { ProfileSettingsPage } from "@/features/settings/profile-settings-page"
import {
  SettingsIndexRedirect,
  SettingsLayout,
} from "@/features/settings/settings-layout"
import { WorkspaceSettingsPage } from "@/features/settings/workspace-settings-page"
import { TeamPage } from "@/features/team/team-page"

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route index element={<RootRedirect />} />

        <Route element={<GuestOnly />}>
          <Route element={<MarketingAuthShell />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<OnboardingOnly />}>
            <Route element={<OnboardingShell />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
            </Route>
          </Route>

          <Route element={<RequireOnboarding />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/repositories" element={<RepositoriesPage />} />
              <Route
                path="/repositories/:repoId"
                element={<RepositoryDetailPage />}
              />
              <Route path="/findings" element={<FindingsPage />} />
              <Route path="/findings/:findingId" element={<FindingDetailPage />} />
              <Route path="/pull-requests" element={<PullRequestsPage />} />
              <Route
                path="/pull-requests/:prId"
                element={<PullRequestDetailPage />}
              />
              <Route path="/scans" element={<ScansPage />} />
              <Route path="/scans/:scanId" element={<ScanDetailPage />} />
              <Route path="/attack-surface" element={<AttackSurfacePage />} />
              <Route path="/offensive" element={<Navigate to="/attack-surface" replace />} />
              <Route path="/pentest" element={<PentestPage />} />
              <Route path="/pentest/:engagementId" element={<PentestDetailPage />} />
              <Route path="/dast" element={<DastPage />} />
              <Route path="/dast/:domainId" element={<DastDetailPage />} />
              <Route
                path="/dast/:domainId/findings/:findingId"
                element={<DastFindingDetailPage />}
              />
              <Route path="/cloud-threats" element={<CloudThreatsPage />} />
              <Route path="/planning" element={<AiPlanningPage />} />
              <Route path="/planning/:planId" element={<AiPlanDetailPage />} />
              <Route path="/compliance" element={<CompliancePage />} />
              <Route path="/compliance/sbom/:repoId" element={<SbomDetailPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/reports/:reportId" element={<ReportDetailPage />} />
              <Route path="/integrations" element={<IntegrationsPage />} />
              <Route
                path="/integrations/:provider"
                element={<IntegrationDetailPage />}
              />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/policies" element={<PoliciesPage />} />
              <Route path="/settings" element={<SettingsLayout />}>
                <Route index element={<SettingsIndexRedirect />} />
                <Route path="profile" element={<ProfileSettingsPage />} />
                <Route path="workspace" element={<WorkspaceSettingsPage />} />
                <Route path="billing" element={<BillingSettingsPage />} />
                <Route
                  path="notifications"
                  element={<NotificationsSettingsPage />}
                />
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App