# Web UI — Missing & Next Features

**Compared to:** [information-architecture.md](./information-architecture.md), [components-and-models.md](./components-and-models.md)  
**As of:** Implementation in `core/web-new/` (mock + localStorage + Quick Test scan)

This doc tracks **gaps** between the plan and the current SPA, and a **suggested order** for what to build next.

---

## Completed (high level)

| Area | Status |
|------|--------|
| App shell (sidebar, topbar, theme) | Done |
| Auth + onboarding routes (mock) | Done |
| Dashboard, repos, findings, scans, compliance, reports | Done |
| Integrations, team, policies, settings | Done |
| Live Quick Test scan (GitHub SSE) | Done |
| Reports (types, PDF/CSV/JSON export) | Done |
| Global search + suggestions | Done |
| PR review detail (15 comments × 5 PRs, code + fix prompts) | Done |
| Connect repo (provider icons) + branch scan dialog | Done |

---

## P0 — Product gaps users feel immediately

| Feature | Plan reference | Current state | Next step |
|---------|----------------|---------------|-----------|
| **Command palette (⌘K)** | IA top bar | Not built | Add `cmdk` + route jump / actions |
| **Notification center** | Dialog registry | Bell shows static dropdown | Sheet + fixture `notifications.ts` + read state |
| **Finding quick-view Sheet** | Findings table | Full page only | Row click → Sheet; link to full detail |
| **Assign finding** | Finding detail dialog | Not in UI | Dialog + member select from team mock |
| **Repository SBOM tab** | IA repo tabs | Compliance is org-wide only | Tab or link to `/compliance/sbom/:repoId` |
| **Real forms (RHF + zod)** | components-and-models | Mostly controlled inputs | Migrate auth/settings/invite forms |
| **Empty / loading / error states** | Shared components | Partial (some tables only) | `EmptyState`, `LoadingBlock`, `ErrorState` |

---

## P1 — Spec’d components not extracted

| Component | Notes |
|-----------|--------|
| `FindingsTable` | Logic duplicated in findings + dashboard |
| `FilterBar` | Duplicated filter rows per page |
| `AiExplanationPanel` / `CodeSnippet` | Finding detail is plain text |
| `ScannerStatusList` | Scan detail could reuse chip list |
| `IntegrationCard` logos | Grid uses text titles only |
| `WorkspaceSwitcher` create workspace | Dialog in spec; switcher is read-only |
| `Upgrade plan` dialog | Billing page static; no locked-feature CTA |
| `Confirm destructive` | Disconnect integration / delete mock |

---

## P2 — Backend / real data (out of phase-1 scope)

| Feature | Notes |
|---------|--------|
| Nest API + Prisma session | Replace `MockSessionProvider` + patches |
| OAuth (GitHub/GitLab) | Login “Continue with GitHub” non-functional by design |
| GitLab live scan | Quick Test is GitHub-only |
| Branch-aware scanner API | UI selects branch; API still clones default ref |
| Webhooks / merge gates | Policies page toggles only |
| Email invites / notifications | Toast-only mocks |

---

## P3 — Polish & a11y

- `/search` full-page results (optional IA route)
- PR **diff panel** (mocked hunk view) per IA
- Mobile global search entry in top bar
- Consistent `findingCount` vs comment count on PR list (prefer live `getReviewCommentsForPullRequest().length`)
- Repository detail: persist tab in URL query
- E2E smoke (Playwright) for auth guard + scan happy path

---

## Suggested next sprint (2–3 weeks, UI-only)

1. **Cmdk palette** + wire existing routes and “Scan repo” / “Generate report” actions  
2. **Finding sheet** + **assign finding** dialog  
3. **Shared `FindingsTable` + `FilterBar`** refactor  
4. **Notification fixtures** + top bar Sheet  
5. **`EmptyState` / `Skeleton`** on every list route  

---

## How to verify PR comments (manual)

1. Pull requests → open each of the 5 PRs  
2. Inline comments section should show **15** items with file, code context, and **Copy prompt**

---

## Doc maintenance

When a row is implemented, move it to **Completed** and link the PR or path in `core/web-new/`.