# HelioAudit NestJS API

Production backend for HelioAudit. Built with NestJS 11.

## Commands

```bash
cd ~/Work/HelioAudit/core/nestjs
npm install
npm run dev
```

Health check:

```bash
curl http://localhost:3001/health
```

## Environment

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `3001` | HTTP server port |
| `DATABASE_URL` | — | Postgres connection (required when starting API with TypeORM) |
| `JWT_SECRET` | — | Auth signing secret (phases 4+) |
| `BREVO_API_KEY` | — | Transactional email (optional in local dev) |

See `.env.example` for scanner, database, JWT, and Brevo variables.

Copy `.env.example` to `.env` when needed.

### API prefixes

- User auth (in progress): `/api/v1/...`
- Quick scan (unchanged): `POST /api/repository/scan`
- Health: `GET /health`

### Migrations

```bash
npm run migration:show
npm run migration:run
npm run migration:revert
```

Migrations load from `src/modules/**/migrations/` (`migrationsRun` is off at startup).

### Auth API (`/api/v1`)

| Area | Routes |
|------|--------|
| Public auth | `POST auth/signup`, `signin`, `refresh`, `forgot-password`, `resend-verification`, `verify-code`, `reset-password` |
| Session | `POST auth/logout`, `GET/PATCH auth/profile`, `POST auth/change-password` |
| Workspaces | `GET auth/organizations`, `POST auth/switch-organization` |
| Org admin | `POST/GET/DELETE organizations/:id/invites`, `POST organizations/:id/transfer-ownership` |
| Team | `GET/POST/PATCH/DELETE users` (JWT `organizationId`) |
| Roles | `GET/POST/PATCH/DELETE roles` (JWT; system roles read-only) |
| Invites | `GET invites/:token`, `POST invites/:token/register` (public), `POST invites/:token/accept` (JWT) |

Roles: **Owner**, **Admin**, **Member**. Email via **Brevo** (`BREVO_API_KEY`; skipped + logged if unset).

## Deployment
```bash
docker compose -p helioaudit-api up -d --build
```