# Stack, Theme & Third-Party Libraries

**Principle:** Prefer mature, well-documented libraries over custom UI. If shadcn/Radix/Lucide already solve it, use them.

## Core stack

| Layer | Choice | Why |
|-------|--------|-----|
| Bundler / app | **Vite** + **React 19** + **TypeScript** | Fast DX; requested baseline |
| Routing | **React Router v7** | Standard SPA routing; data routers for loaders later |
| Styling | **Tailwind CSS v4** | Utility-first; matches landing-page toolchain |
| Component system | **shadcn/ui** (Radix / Base UI primitives via CLI) | Copy-in components, accessible, themeable; do not invent Button/Dialog/Select |
| Icons | **lucide-react** | Default for shadcn; huge set; no custom SVG icon set |
| Validation | **Zod** | Shared schemas for forms + fixture typing |
| Forms | **react-hook-form** + **@hookform/resolvers** + shadcn `Form` | Industry default with shadcn |
| Tables | **@tanstack/react-table** + shadcn Data Table pattern | Findings, repos, members — no custom grid |
| Charts | **Recharts** (shadcn chart wrappers) | Severity breakdown, score trends |
| Toasts | **sonner** | Used by shadcn; one-line feedback |
| Command palette | **cmdk** + shadcn `Command` | Global “Go to…” / search UI |
| Dates | **date-fns** | Lightweight formatting |
| Class merge | **clsx** + **tailwind-merge** (`cn` helper) | shadcn standard |
| Theme class | **next-themes**-style or **class-based dark** via `html.dark` | Dark-first product UI |
| Mock data | Local **fixtures** (`src/mocks/*.ts`) + optional **MSW** later | UI-only; swap for API later |
| Code snippets | **shiki** or **react-syntax-highlighter** | Finding file/line previews |

### Explicitly avoid (phase 1)

- Hand-rolled icon packs, button kits, or modal systems
- CSS-in-JS (Emotion/Styled-components) as primary styling
- Connecting to `core/api` or `quick-test` endpoints
- Building a design system from scratch

## CSS framework

**Tailwind CSS v4** with CSS variables mapped into `@theme`.

Scaffold path (when implementing):

```bash
pnpm create vite@latest web-new --template react-ts
# then
pnpm dlx shadcn@latest init -t vite
```

Or one-shot via shadcn Vite template / preset: [ui.shadcn.com/docs/installation/vite](https://ui.shadcn.com/docs/installation/vite).

## Theme

### Direction

**Dark-first security / terminal ops** — align with landing brand, not a generic purple dashboard.

| Token role | Landing reference | Web app approach |
|------------|-------------------|------------------|
| Base / page | `#08090b` | `--background` |
| Surface / cards | `#111214` / `#1a1b1e` | `--card`, `--popover`, `--muted` |
| Border | `#26272b` | `--border`, `--input` |
| Text | `#e4e4e7` / muted `#a1a1aa` | `--foreground`, `--muted-foreground` |
| Accent | mint `#00f5a0` | `--primary` (and chart accent) |
| Severity | critical/high/medium/low palette | Custom CSS vars `--sev-*` (not inventing new hues) |

### shadcn style preset

- **Style:** `new-york` (compact, product-UI friendly)
- **Base color:** start from **neutral / zinc**, then **override CSS variables** to mint accent + Helio surfaces
- **Radius:** ~10–14px (match landing `--radius`)
- **Fonts:** reuse landing pairing conceptually — **Geist Sans** (UI) + **JetBrains Mono** (paths, scores, IDs). Load via `@fontsource` or Google Fonts; do not design custom typefaces.

Optional later: generate a shadcn **preset** via [shadcn/create](https://ui.shadcn.com/create) once tokens are locked.

### Light mode

Support token slots for light mode, but **ship dark as default**. Toggle can use shadcn theme switcher pattern.

## Third-party targets (by UI concern)

### Primitives & layout (shadcn CLI)

Install as needed (do not reimplement):

`button`, `input`, `label`, `textarea`, `checkbox`, `switch`, `select`, `dropdown-menu`, `popover`, `dialog`, `sheet`, `drawer`, `tabs`, `badge`, `avatar`, `separator`, `scroll-area`, `tooltip`, `skeleton`, `card`, `table`, `breadcrumb`, `sidebar`, `navigation-menu`, `command`, `form`, `sonner`, `alert`, `alert-dialog`, `progress`, `chart`

### Icons

- **lucide-react** only for UI chrome and feature icons
- Brand logos (GitHub, GitLab, etc.): use **simple-icons** or official SVGs from Simple Icons package — still third-party, not hand-drawn

### Data-heavy UI

| Need | Library |
|------|---------|
| Sortable/filterable findings table | TanStack Table + shadcn |
| Virtualized long lists | `@tanstack/react-virtual` if lists get large |
| Diff / file tree (review UI) | Prefer existing libs e.g. **react-resizable-panels** + tree from shadcn patterns; evaluate `@git-diff-view/react` or similar before custom |
| Markdown in AI explanations | **react-markdown** + **remark-gfm** |

### App chrome

| Need | Library |
|------|---------|
| App sidebar layout | shadcn **Sidebar** block |
| Responsive sheet nav | shadcn `Sheet` |
| Empty / error illustrations | Prefer **lucide** empty states or a small set from **undraw**/SVG packs — avoid custom illustration system |

## Proposed folder layout (future `core/web-new`)

```text
core/web-new/
  src/
    app/                 # routes, layouts
    components/
      ui/                # shadcn primitives only
      layout/            # AppShell, Sidebar, Topbar
      domain/            # FindingRow, RepoCard, SeverityBadge…
    features/            # page-level feature modules
    mocks/               # fixtures typed to domain models
    lib/                 # cn, formatters
    styles/              # globals + theme tokens
  components.json        # shadcn config
  package.json
```

## Dependency summary (planned)

```text
react, react-dom, react-router
tailwindcss, @tailwindcss/vite
class-variance-authority, clsx, tailwind-merge
lucide-react
radix / shadcn components (via CLI)
zod, react-hook-form, @hookform/resolvers
@tanstack/react-table
recharts
sonner
cmdk
date-fns
react-markdown
```

Exact versions to be pinned at scaffold time.
