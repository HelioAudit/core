# Agent Skills for Building the Web UI

Before implementation, install these skills so coding agents follow React, shadcn, and UI quality practices instead of inventing one-off patterns.

Browse the ecosystem: [https://skills.sh/](https://skills.sh/)

## Recommended installs

### 1. shadcn/ui (required for this stack)

Project-aware guidance for Vite + Tailwind + shadcn CLI, theming, and composition.

```bash
pnpm dlx skills add shadcn/ui
```

Docs: [ui.shadcn.com/docs/skills](https://ui.shadcn.com/docs/skills)  
Vite setup: [ui.shadcn.com/docs/installation/vite](https://ui.shadcn.com/docs/installation/vite)

### 2. Vercel agent skills (React + web UI quality)

```bash
npx skills add vercel-labs/agent-skills
```

High-value skills from that pack:

| Skill | Why |
|-------|-----|
| `vercel-react-best-practices` | Performance, data fetching, bundle discipline (~900K+ installs) |
| `vercel-composition-patterns` | Compound components; avoid boolean-prop soup |
| `web-design-guidelines` | Accessibility, forms, focus, dark mode, UX audit (~900K+ installs) |

Source: [skills.sh/vercel-labs/agent-skills](https://www.skills.sh/vercel-labs/agent-skills)

### 3. Frontend design taste (optional but useful)

Avoid generic “AI dashboard” look while staying on shadcn primitives:

| Skill | Install | Notes |
|-------|---------|--------|
| `frontend-design` | `npx skills add https://github.com/vercel-labs/agent-eval --skill frontend-design` | Distinctive UI direction (~1.2M installs on leaderboard) |
| `emil-design-eng` | `npx skills add emilkowalski/skills` | Design-engineering polish (~500K) |
| `review-animations` / `animation-vocabulary` | same pack | Motion only if needed; keep subtle |

Prefer **product clarity** over decorative maximalism; HelioAudit is a security console.

### 4. Spec / implementation workflow (optional)

If we flesh plans into tickets before coding:

```bash
npx skills add mattpocock/skills
```

Useful entries from that ecosystem (leaderboard): `to-spec`, `implement`, `implement-spec`, `prototype`.

## How we will use them (when coding starts)

1. Scaffold with **shadcn Vite** skill/CLI — not a hand-rolled component folder.  
2. Build pages with **composition-patterns** + domain wrappers over `components/ui`.  
3. After major UI slices, run a **web-design-guidelines** pass (a11y, focus, forms).  
4. Use **react-best-practices** when adding tables, charts, and route-level code splitting.

## Skills search note

`npx skills find <query>` may return empty depending on CLI/index; prefer the [skills.sh leaderboard](https://skills.sh/) and known owners (`vercel-labs`, `shadcn`, `emilkowalski`, `mattpocock`) when discovering more.

## Do not install yet for this phase

User asked for **plan only**. Skills above are **documented for install at implementation kickoff**, not applied in this planning change set.

When ready to implement, install at least:

```bash
pnpm dlx skills add shadcn/ui
npx skills add vercel-labs/agent-skills
```
