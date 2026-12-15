import type { ReviewComment } from "@/mocks/types"

/** AI review thread for PR #918 — multi-tenant billing filters */
export const pr918ReviewComments: ReviewComment[] = [
  {
    id: "cmt_918_01",
    pullRequestId: "pr_918",
    file: "src/db/query.ts",
    line: 88,
    severity: "critical",
    body:
      "SQL injection: `tenantId` from the request is interpolated into the query string. An attacker can break out of the filter clause.",
    codeSnippet: `const sql = \`SELECT * FROM invoices WHERE tenant_id = '\${tenantId}'\`;
await db.raw(sql);`,
    fixPrompt:
      "Refactor `src/db/query.ts` around line 88 to use parameterized queries with the existing DB client (placeholders `$1`), validate `tenantId` as a UUID before query execution, and add a unit test that proves malicious input cannot alter query structure.",
    createdAt: "2026-12-01T04:21:10.000Z",
  },
  {
    id: "cmt_918_02",
    pullRequestId: "pr_918",
    file: "src/middleware/tenant.ts",
    line: 41,
    severity: "critical",
    body:
      "Tenant middleware trusts `X-Tenant-Id` without signature or session binding — spoofed header can access another org's billing data.",
    codeSnippet: `const tenantId = req.headers['x-tenant-id'] as string;
req.tenantId = tenantId || 'default';`,
    fixPrompt:
      "Update `src/middleware/tenant.ts` to resolve tenant only from the authenticated session JWT (`sub` / `org_id` claims). Reject requests when header tenant disagrees with token. Document the breaking change in the PR description.",
    createdAt: "2026-12-01T04:21:42.000Z",
  },
  {
    id: "cmt_918_03",
    pullRequestId: "pr_918",
    file: "src/api/billing/filters.ts",
    line: 19,
    severity: "high",
    body:
      "User-controlled `sort` field is passed to `ORDER BY` without an allowlist — risk of SQL injection via sort column names.",
    codeSnippet: `const order = req.query.sort ?? 'created_at';
return repo.list({ orderBy: order });`,
    fixPrompt:
      "In `src/api/billing/filters.ts`, replace dynamic `orderBy` with an enum map (`created_at`, `amount`, `status` only). Return 400 for unknown sort keys.",
    createdAt: "2026-12-01T04:22:05.000Z",
  },
  {
    id: "cmt_918_04",
    pullRequestId: "pr_918",
    file: "src/api/billing/filters.ts",
    line: 54,
    severity: "medium",
    body:
      "Missing authorization check: any authenticated user can filter invoices for any `tenantId` query param.",
    codeSnippet: `router.get('/invoices', async (req, res) => {
  const rows = await listInvoices(req.query.tenantId);
  res.json(rows);
});`,
    fixPrompt:
      "Enforce `requireTenantScope(req)` before `listInvoices` and ignore client-supplied tenant IDs except for platform admins. Align with existing policy in `src/auth/policies.ts`.",
    createdAt: "2026-12-01T04:22:28.000Z",
  },
  {
    id: "cmt_918_05",
    pullRequestId: "pr_918",
    file: "src/db/query.ts",
    line: 102,
    severity: "high",
    body:
      "LIKE pattern built from search input without escaping `%` / `_` wildcards — enables broad data exfiltration across tenants when combined with weak tenant checks.",
    codeSnippet: `const term = req.query.q;
const clause = \`name LIKE '%\${term}%'\`;`,
    fixPrompt:
      "Escape LIKE metacharacters in user search terms or use `ILIKE` with a full-text index. Add regression test with `%` payload.",
    createdAt: "2026-12-01T04:22:51.000Z",
  },
  {
    id: "cmt_918_06",
    pullRequestId: "pr_918",
    file: "src/services/billing/export.ts",
    line: 33,
    severity: "medium",
    body:
      "CSV export streams all matching rows without pagination cap — potential DoS and accidental cross-tenant bulk export.",
    codeSnippet: `for await (const row of cursor) {
  res.write(formatCsvRow(row));
}`,
    fixPrompt:
      "Cap export at 10k rows, require `export:billing` permission, and log tenant + user id per export job in `src/services/billing/export.ts`.",
    createdAt: "2026-12-01T04:23:14.000Z",
  },
  {
    id: "cmt_918_07",
    pullRequestId: "pr_918",
    file: "src/validators/tenant.ts",
    line: 12,
    severity: "low",
    body:
      "UUID regex is duplicated and looser than the org standard — use shared `isUuid` from `packages/validators`.",
    codeSnippet: `const UUID_RE = /^[0-9a-f-]{36}$/i;
if (!UUID_RE.test(tenantId)) throw new Error('bad tenant');`,
    fixPrompt:
      "Import `isUuid` from `@acme/validators` in `src/validators/tenant.ts` and delete the local regex. Run `pnpm lint` in payments-api.",
    createdAt: "2026-12-01T04:23:37.000Z",
  },
  {
    id: "cmt_918_08",
    pullRequestId: "pr_918",
    file: "tests/middleware/tenant.test.ts",
    line: 8,
    severity: "medium",
    body:
      "New tenant middleware has no tests for forged headers or missing session org — add cases before merge.",
    codeSnippet: `it('sets tenant from header', () => {
  const req = mockReq({ headers: { 'x-tenant-id': 't1' } });
  tenantMiddleware(req, res, next);
  expect(req.tenantId).toBe('t1');
});`,
    fixPrompt:
      "Extend `tests/middleware/tenant.test.ts` with cases: (1) JWT org wins over header, (2) mismatched header returns 403, (3) invalid UUID rejected. Mirror patterns from `tests/auth/session.test.ts`.",
    createdAt: "2026-12-01T04:24:00.000Z",
  },
  {
    id: "cmt_918_09",
    pullRequestId: "pr_918",
    file: "src/db/query.ts",
    line: 71,
    severity: "medium",
    body:
      "Error handling logs full SQL string including tenant id — may leak PII into centralized logs.",
    codeSnippet: `catch (err) {
  logger.error({ sql, tenantId, err }, 'query failed');
}`,
    fixPrompt:
      "Redact SQL text and tenant identifiers in logs; log only query name hash and error code. Use structured field `queryId: 'listInvoices'`.",
    createdAt: "2026-12-01T04:24:23.000Z",
  },
  {
    id: "cmt_918_10",
    pullRequestId: "pr_918",
    file: "openapi/billing.yaml",
    line: 44,
    severity: "low",
    body:
      "OpenAPI spec documents `tenantId` as optional query param without noting admin-only behavior — clients may depend on insecure pattern.",
    codeSnippet: `tenantId:
  type: string
  in: query
  required: false`,
    fixPrompt:
      "Update `openapi/billing.yaml`: mark `tenantId` as internal/admin-only, reference session-scoped default, and regenerate SDK stubs.",
    createdAt: "2026-12-01T04:24:46.000Z",
  },
  {
    id: "cmt_918_11",
    pullRequestId: "pr_918",
    file: "src/cache/billing.ts",
    line: 27,
    severity: "high",
    body:
      "Redis cache key uses only `tenantId` from query string — cache poisoning could serve one tenant's filters to another.",
    codeSnippet: `const key = \`billing:filters:\${req.query.tenantId}\`;
return cache.get(key);`,
    fixPrompt:
      "Build cache keys from signed session org id (`billing:filters:${session.orgId}:${hash(filters)}`). Invalidate on tenant migration events.",
    createdAt: "2026-12-01T04:25:09.000Z",
  },
  {
    id: "cmt_918_12",
    pullRequestId: "pr_918",
    file: "src/api/billing/filters.ts",
    line: 88,
    severity: "medium",
    body:
      "`limit` query param accepts unbounded integers — clamp to prevent heavy DB scans.",
    codeSnippet: `const limit = Number(req.query.limit) || 50;`,
    fixPrompt:
      "Clamp `limit` to max 100 in `parsePagination(req)` and return 400 when exceeded. Default remains 50.",
    createdAt: "2026-12-01T04:25:32.000Z",
  },
  {
    id: "cmt_918_13",
    pullRequestId: "pr_918",
    file: "migrations/20261201_tenant_filters.sql",
    line: 6,
    severity: "medium",
    body:
      "New index on `invoices(tenant_id)` is missing concurrent creation — will lock table in production.",
    codeSnippet: `CREATE INDEX idx_invoices_tenant ON invoices(tenant_id);`,
    fixPrompt:
      "Change migration to `CREATE INDEX CONCURRENTLY idx_invoices_tenant ON invoices(tenant_id)` and split into non-transactional migration per our DB playbook.",
    createdAt: "2026-12-01T04:25:55.000Z",
  },
  {
    id: "cmt_918_14",
    pullRequestId: "pr_918",
    file: "src/middleware/rateLimit.ts",
    line: 15,
    severity: "low",
    body:
      "Rate limiter key does not include tenant — one tenant can exhaust shared quota for the billing API route group.",
    codeSnippet: `keyGenerator: (req) => req.ip,`,
    fixPrompt:
      "Use `keyGenerator: (req) => \`\${req.session?.orgId ?? req.ip}:billing\`` in rate limit config for `/api/billing/*`.",
    createdAt: "2026-12-01T04:26:18.000Z",
  },
  {
    id: "cmt_918_15",
    pullRequestId: "pr_918",
    file: "README.md",
    line: 1,
    severity: "low",
    body:
      "PR adds multi-tenant billing filters but README lacks rollout / feature flag note for gradual enablement.",
    codeSnippet: `## Billing filters\n\nNew query params for invoice list.`,
    fixPrompt:
      "Document `BILLING_TENANT_FILTERS` feature flag, default off in prod, and link to runbook for enabling per workspace in README.md.",
    createdAt: "2026-12-01T04:26:41.000Z",
  },
]