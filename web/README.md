# HelioAudit Web

Vite + React console shell. **Auth UI** matches the HelioAudit mockups (dark grid, mint accents, split marketing + form card).

## Routes

| Path | Page |
|------|------|
| `/login` | Welcome back / sign in |
| `/signup` | Create account (+ organization name) |
| `/verify-email` | Email link (`?email=&code=`) or check-your-email + resend |
| `/forgot-password` | Send reset link |
| `/reset-password` | New password |
| `/password-reset/success` | Success screen |

## Dev

```bash
cd core/web
npm install
npm run dev
```

App URL: **http://127.0.0.1:4321**

## API (signup)

Auth uses **axios** (`src/lib/api/api-client.ts` + `src/lib/api/auth/api.ts`):

| Flow | Endpoints |
|------|-----------|
| Signup | `POST /api/v1/auth/signup` → `/verify-email?email=` or `/login` per `requiresEmailVerification` |
| Sign in | `POST /api/v1/auth/signin` → tokens in `localStorage`, redirect `/home` |
| Verify link | `/verify-email?email=&code=` → `POST /api/v1/auth/verify-code` |
| Resend | `POST /api/v1/auth/resend-verification` |

Set **`APP_URL=http://127.0.0.1:4321`** on the API (in `core/api/.env`) so verification emails contain the correct link.

- Run **`core/api`** (see `PORT` in `core/api/.env`, often **3001**).
- Set **`VITE_API_BASE_URL`** in `core/web/.env` to that API origin (e.g. `http://127.0.0.1:3001`). The browser calls the API directly; CORS is enabled on the API.

## Files

- `src/components/layout/marketing-auth-shell.tsx` - split marketing + form layout
- `src/features/auth/login-page.tsx`
- `src/features/auth/signup-page.tsx`
- `src/index.css` - `.helio-surface`, `.helio-auth-enter`, mint on dark

Recreate prompt: **`docs/AUTH_UI_RECREATE_PROMPT.md`** (login + signup only).