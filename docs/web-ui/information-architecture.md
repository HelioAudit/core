# Information Architecture — Pages & Navigation

UI-only SPA. All pages render from **mock fixtures**. Deep links should work via React Router.

## App shells

| Shell | Used by | Notes |
|-------|---------|--------|
| **MarketingAuthShell** | Login, Signup, Forgot password | Centered card; minimal chrome |
| **OnboardingShell** | First-run wizard | Stepper; no main sidebar yet |
| **AppShell** | All authenticated product pages | shadcn Sidebar + top bar + content |
| **SettingsShell** | Nested under AppShell | Secondary nav for org/user settings |

## Primary navigation (AppShell sidebar)

Suggested groups (labels can follow i18n later):

1. **Overview** — Dashboard  
2. **Work** — Repositories, Pull Requests, Reviews  
3. **Risk** — Findings, Scans, Compliance & SBOM  
4. **Insights** — Reports  
5. **Connect** — Integrations  
6. **Admin** — Team, Policies, Settings  

Top bar: workspace switcher, global search (`cmdk`), notifications (UI only), user menu, theme toggle.

## Route map

Paths are proposals for `core/web-new` (prefix none; Vite SPA at `/`).

### Auth & onboarding

| Route | Page | Purpose |
|-------|------|---------|
| `/login` | Login | Email/password + “Continue with GitHub” (non-functional) |
| `/signup` | Signup | Create account UI |
| `/forgot-password` | Forgot password | Request reset UI |
| `/onboarding` | Onboarding | Connect Git provider → create workspace → invite (mocked steps) |

### Core product

| Route | Page | Purpose |
|-------|------|---------|
| `/` | Redirect | → `/dashboard` when “authenticated” mock session |
| `/dashboard` | Dashboard | Security score, open findings, recent reviews, repo health widgets |
| `/repositories` | Repositories | List + filters (provider, risk, language) |
| `/repositories/:repoId` | Repository detail | Tabs: Overview, Findings, PRs, Scans, SBOM |
| `/pull-requests` | Pull requests | Org-wide PR list with review status |
| `/pull-requests/:prId` | PR / Review detail | AI review summary, comments, findings on diff (mocked) |
| `/findings` | Findings inbox | Cross-repo findings table (severity, type, status) |
| `/findings/:findingId` | Finding detail | Description, recommendation, file snippet, status actions |
| `/scans` | Scans | Scan history / “Quick Test” style results list |
| `/scans/:scanId` | Scan report | Score, scanner chips, findings preview (mirrors landing dashboard UX) |
| `/compliance` | Compliance & SBOM | License + SBOM inventory views |
| `/compliance/sbom/:repoId` | SBOM detail | Component table for one repo |
| `/reports` | Reports | Executive report cards + export buttons (UI only) |
| `/reports/:reportId` | Report detail | Charts + narrative sections from fixtures |
| `/integrations` | Integrations | GitHub/GitLab/Bitbucket/Azure DevOps/CI cards |
| `/integrations/:provider` | Integration detail | Connect/configure form UI |

### Team & settings

| Route | Page | Purpose |
|-------|------|---------|
| `/team` | Team members | Seats, roles, invite CTA |
| `/policies` | Policies | Review/security policy toggles (mock) |
| `/settings` | Settings hub | Links into nested settings |
| `/settings/profile` | Profile | Name, email, avatar |
| `/settings/workspace` | Workspace | Name, default branch rules (UI) |
| `/settings/billing` | Billing | Plan cards (Pro / Pro Plus / Custom) — static |
| `/settings/notifications` | Notifications | Preference switches |

### Utility

| Route | Page | Purpose |
|-------|------|---------|
| `/search` | Search results | Optional full-page fallback for cmdk |
| `*` | Not found | shadcn empty state |

## Page → key UI blocks

| Page | Primary blocks |
|------|----------------|
| Dashboard | Stat cards, severity chart, recent findings table, activity feed |
| Repositories | Data table + repo risk badge |
| Repository detail | Header + Tabs + nested tables |
| Findings | Filter bar + Data table + row → Sheet/detail |
| Finding detail | Severity badge, markdown recommendation, code block |
| PR Review | Split: summary / findings list / mocked diff panel |
| Scan report | Score ring, scanner status list, findings table |
| SBOM | Package table (name, version, license, vulns) |
| Integrations | Card grid with connect buttons |
| Team | Members table + Invite dialog |
| Billing | Pricing cards (reuse landing plan names) |

## Navigation behavior (UI only)

- “Authenticated” = `localStorage` mock flag or React context `MockSessionProvider`
- Sidebar active state from route match
- Finding / PR rows open **detail route** or **Sheet** (prefer Sheet for quick triage, full page for shareable URL — support both where useful)
- Workspace switcher changes fixture set (e.g. `acme` vs `demo`) without API

## Out of scope for v1 page set

- Real IDE / CLI surfaces  
- Live agentic pentest consoles  
- Full policy-as-code editor  
- Multi-locale UI (can follow landing EN/AR later)

Those can appear as **disabled/coming soon** cards on Dashboard or Integrations.
