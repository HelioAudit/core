# HelioAudit Web UI — Planning Index

**Status:** In progress — see [`../../web-new/`](../../web-new/) (product SPA live; mock + Quick Test scan). Gap list: [missing-features.md](./missing-features.md)  
**Scope:** React + Vite **UI-only** app with mock/fixture data. No backend API integration in phase 1.  
**Intended location (later):** `core/web-new/`

This folder is the source of truth for how we will build the product web app. Implementation must wait until these docs are accepted.

## Documents

| Doc | Purpose |
|-----|---------|
| [stack.md](./stack.md) | CSS framework, theme, third-party UI/icons/tables/forms |
| [information-architecture.md](./information-architecture.md) | Routes, pages, navigation, layout shells |
| [components-and-models.md](./components-and-models.md) | Reusable components, modals/drawers, domain models (fixtures) |
| [agent-skills.md](./agent-skills.md) | Recommended agent skills to install before coding |

## Goals

1. Ship a **clickable product UI** that matches HelioAudit’s security / engineering-intelligence product.
2. **Reuse** established libraries and themes — do not hand-roll icons, primitives, tables, or form controls.
3. Keep the app **API-agnostic** for now: typed domain models + mock fixtures that can later map to NestJS (`core/api`).
4. Stay visually aligned with the landing brand (near-black surfaces, mint accent, severity colors) via tokens, not custom one-off CSS.

## Non-goals (phase 1)

- Real auth, OAuth, or scanner API calls
- Prisma / PostgreSQL wiring
- Production deploy pipeline (can be noted, not built)
- Replacing the Next.js marketing site (`landing-page/`)

## Suggested build phases (after approval)

1. Scaffold Vite + React + TS + Tailwind + shadcn  
2. App shell (sidebar, topbar, theme tokens)  
3. Mock data layer + routing  
4. Core pages (Dashboard → Repos → Findings → Reviews)  
5. Secondary pages (SBOM, Reports, Integrations, Settings)  
6. Polish (empty/loading/error states, a11y pass via skills)

## Related code today

- Backend workspace: [`../../README.md`](../../README.md)
- Nest API: [`../../api/`](../../api/)
- Quick-test scanner types: [`../../api/src/modules/quick-scan/types.ts`](../../api/src/modules/quick-scan/types.ts)
- Marketing / brand tokens: [`../../../landing-page/src/app/globals.css`](../../../landing-page/src/app/globals.css)
