# API hardening and consolidation plan

Audience: an implementing agent. Scope: `/back` (Express 4 + Sequelize + MySQL), plus the front service layer (`/front/src/services/*`) wherever a back change breaks a call.

Before starting: read `docs/constitution.md` and the active spec in `specs/` (AGENTS.md rule). Do NOT edit files under `specs/` unless the user asks; when a phase changes a response shape, propose a new spec to the user instead. Follow TDD (vitest, `back/__tests__/`): failing test first, then implementation. Identifiers in English, user-facing messages in Spanish. Do not add dependencies or DB migrations without asking the user first.

Every phase is an independent, shippable unit (own branch/commits). Tests and `back/API_DOCUMENTATION.md` go with the code. Close each phase with `Risk: item N (reason)` or `Risk: none`.

All findings below were verified by reading the code at commit `2e66699` (branch `feat/ledger-ui-consistency`). Nothing was executed against a running server or a real DB, so each finding must be reproduced by a failing test before it is fixed.

Severity legend: CRITICAL = exploitable now, HIGH, MEDIUM, LOW.

---

## Phase 1 — Authorization holes (CRITICAL, do first, ship alone)

Files: `back/v1/routes/{rols,users,movements,budgets}.js`, `controllers/*`, `services/{users,rols,movements,budgets}.js`, `helpers/tokengenator.js`; front `services/rolsAndPermissions.js`, `services/users.js`, `services/movements.js`.

### 1.1 `/v1/rols/*` has no auth at all (CRITICAL)
Every route is public: create/update/delete roles and `POST /assign-permission`. An anonymous caller can grant any permission to any role.
- `checkToken` on every route. Mutating routes need an admin permission: check `back/seeders` for existing names (`viewUsers`, `updateUser`, ...) and reuse; if none fits, add `manageRoles` via a seeder (ask the user).
- Read routes (`GET /`, `/permissions`, `/and-permissions`, `/:id`): `checkToken` + admin permission (the front Config page and user form are admin screens; verify).
- Replace `DELETE /delete-permission/:idRol&:idPermission` (the `&` in the path is fragile) with `DELETE /rols/:idRol/permissions/:idPermission`; update the front call in the same change.
- Guard against deleting a role that still has users and against removing the last admin's permissions.

### 1.2 `/v1/users` mostly public (CRITICAL)
`GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` have no middleware. Anyone can create an admin (`idRol` from body), edit any user's email/role/status, read any user's profile, or delete users (`DELETE /1,2,3` bulk).
- `GET /:id`: `checkToken`; allowed when `id === req.user.idUser` or caller has `viewUsers`.
- `POST /`: `checkToken` + admin permission.
- `PUT /:id`: `checkToken`; self-update allowed but strip `idRol` and `status` unless caller has `updateUser`.
- `DELETE /:id`: `checkToken` + admin permission; validate every id is a positive integer, cap batch size, forbid deleting yourself and the last admin.
- `PUT /status/:id`: whitelist body to `{ status }`. Today `req.body` goes straight to `User.update` (mass assignment of `idRol`, `password`).
- `GET /users/rols` is unreachable (declared after `/:id`) and duplicates `GET /rols`: delete route + controller + service function.
- `createUser` bug: `findEmailExists.lenght` (typo) means the duplicate-email check never works. Failing test first.
- `updateUser` password change: also require the new password to pass `validatePassword`.

### 1.3 `POST /movements` takes `idUser` from the body (CRITICAL)
No `checkToken`; `services/movements.js:335` writes `idUser: movementData.idUser`. Anyone can create movements for any user.
- Add `checkToken`; use `getAuthenticatedUserId(req)`; ignore body `idUser`. Change the signature to `createMovement(movementData, userId)` and check other callers (MCP write executor, linked-movement sync) so they keep working.
- The front `createIncome` (`front/src/services/movements.js:68`) sends NO `Authorization` header: add it, or the app breaks after this fix.

### 1.4 Budgets IDOR (CRITICAL, new)
`PUT /budgets/:id` and `DELETE /budgets/:id` call `Budget.update/destroy({ where: { id } })` with no `idUser` filter (`services/budgets.js`). Any logged-in user can edit or delete anyone's budget. `createBudget` also persists arbitrary body fields.
- Scope both queries by `{ id, idUser }`; return 404 when not owned.
- `createBudget`: whitelist `{ idCategory, amount }`, validate `amount > 0`, category exists, and use the existing `upsertBudgetForUser` so one budget per user+category (today duplicates are possible).

### 1.5 Front calls that will break
These call endpoints without `Authorization` and will start failing after 1.1-1.3. Fix them in the same PR, else the Config/Users/new-income screens regress: `front/src/services/rolsAndPermissions.js` (all fetches), `services/users.js` (check each), `services/movements.js` `createIncome`/`createExpense`, `services/categories.js` and `services/wayToPay.js` if you decide to protect them (see 1.6). Prefer one shared `authFetch` helper in the front instead of repeating the header; do not refactor beyond what the fix needs.

### 1.6 Public reference data
`GET /categories`, `GET /way-to-pay` and `GET /rols/permissions` expose catalog data publicly. Low sensitivity: decide with the user; default = `checkToken` for categories/way-to-pay (front already logs in first), admin-only for permissions.

### 1.7 Controllers that `throw` inside `catch`
`controllers/users.js` (`getOneUser`, `getRols`) and most of `controllers/rols.js` do `throw new Error(error)` inside an async handler. Express 4 does not catch async rejections, so the request hangs or the process gets an unhandled rejection. Replace with a response (full fix in Phase 6).

### Tests
New `back/__tests__/routes.authorization.test.js`: for every route in `rols`, `users`, `budgets`, `POST /movements`, assert 401 (no token), 403 (no permission), 404 for another user's resource, and the success path. Follow the local style of `movements.auth.test.js`; do not add supertest without asking.

Risk: item 2 (security) and item 3 (contract); needs an independent verification pass.

---

## Phase 2 — Auth abuse protection and token hygiene

Files: `routes/auth.js`, `helpers/rateLimit.js`, `helpers/tokengenator.js`, `controllers/auth.js`, `services/auth.js`, `utils/resetPassword.js`, `utils/validateEnv.js`.

1. **Rate limit** (HIGH): `createIpRateLimit` exists but only WebAuthn and MCP use it. Apply it to `POST /auth`, `/auth/sing-up`, `/auth/reset-password`, `/auth/forgot-password` (e.g. login 10/min per IP; reset email 5 per 15 min). Also key login attempts by account (username/email) to slow credential stuffing from many IPs.
2. **User enumeration** (HIGH): login returns 404 "Usuario no encontrado" vs 401 "contraseña incorrecta"; `reset-password` confirms whether an email exists. Return one generic 401 for login and a neutral 200 for reset. Update front error handling and tests that depend on the 404 text.
3. **Password policy** (HIGH): `signUp` and `resetPassword` do not call `validatePassword` (only admin `createUser` does), and `signUp` does not validate email format. Apply the same policy to all three entry points, plus `updateUser.newPassword`.
4. **Stale JWT** (HIGH, product decision): the token (7d default) embeds `rol` and `permissions`, `checkToken` never hits the DB, so disabling a user or changing a role has no effect until expiry. Ask the user: (a) check `User.status` + role on every request (1 cheap indexed query), or (b) short access token + refresh. Implement the chosen one.
5. **Reset token** (HIGH): signed with the same `SESSION_SECRET` and a payload shape that `jwt.verify` in `checkToken` would also accept as a session; not single-use. Sign with an `aud: 'password-reset'` claim (or a dedicated `RESET_SECRET`, tell the user if a new env var is needed), reject that audience in `checkToken`, and make it single-use (store a hash/jti or compare against `User.updatedAt`/password hash at issue time).
6. **SMTP TLS** (MEDIUM): `tls: { rejectUnauthorized: false }` in `utils/resetPassword.js` disables certificate validation. Remove, or gate behind an explicit dev-only env flag. Also stop `console.log(error)` of mail errors.
7. **`GET /auth/verify-token?token=`** (MEDIUM): token in the query string ends up in logs/history. Support the `Authorization` header and migrate the front; keep the query form only for backward compat for one release.
8. `signUp` hardcodes `idRol: 2` (LOW): resolve the default role by name from the seeders instead.
9. Route names are swapped: `/reset-password` sends the email and `/forgot-password` applies the new password (LOW). Rename only together with the front change; otherwise document.
10. `sing-up` typo: add `/sign-up` as the canonical route and keep the old one as alias.

Risk: item 2; independent verification required.

---

## Phase 3 — MCP OAuth and push hardening (new)

Files: `services/mcpOAuth.js`, `controllers/mcpOAuth.js`, `routes/mcpOAuth.js`, `routes/oauthMetadata.js`, `services/push.js`, `controllers/push.js`, `helpers/mcpAuth.js`, `helpers/mcpRateLimit.js`, `helpers/rateLimit.js`.

### OAuth
1. **Unauthenticated, unlimited client registration** (HIGH): `POST /mcp/oauth/register` and `POST /mcp/oauth/token` have no rate limit. Anyone can fill `McpOAuthClients` with rows. Add `createIpRateLimit` to `register`, `token`, `authorize`, and cap client rows (or purge unused clients after N days).
2. **Auth code reuse race** (HIGH): `exchangeCodeForTokens` reads `usedAt: null`, then `entry.update({ usedAt })` separately; two parallel requests can both succeed. Make it atomic like WebAuthn's `consumeChallenge` (`UPDATE ... WHERE usedAt IS NULL`, check affected rows).
3. **`redirect_uri` not verified at the token endpoint** (HIGH, RFC 6749 §4.1.3): the code stores `redirectUri` but `exchangeCodeForTokens` never compares it with the request. Require and compare it.
4. **Refresh tokens** (MEDIUM): rotated but no expiry and no reuse detection. Add an absolute lifetime (e.g. 30-90 days) and, on reuse of a revoked refresh token, revoke the whole authorization.
5. **PKCE required at `decide`** (LOW): `decide` accepts a missing `codeChallenge` and creates an unusable code; reject with 400 up front. Also reject `registered.length === 0` loopback fallback if all clients are registered with URIs.
6. **Issuer from Host header** (MEDIUM): `routes/oauthMetadata.js` builds the issuer from `req.get('host')`. Use a configured public URL env (confirm the name with the user).
7. **Expired data is never purged** (MEDIUM): `McpOAuthTokens`, `McpOAuthAuthorizationCodes`, `McpPendingOperations`, `WebAuthnChallenges` only grow (WebAuthn purges only when someone requests options). Add a small purge job (interval in `bin/www` or a script) deleting expired/used rows.
8. `controllers/mcpOAuth.js` `listConnections`/`revokeConnection` and PAT controllers return `error.message` on 500 (LOW). Return a generic message and log the detail.

### Rate limiter itself
`helpers/rateLimit.js`: when `buckets.size > 1000` it iterates the whole Map on every `consume` (O(n) per request while entries are still fresh), and the MCP limiter keys by hash of the bearer, so a flood of random tokens inflates the Map. Replace with periodic cleanup (e.g. every N seconds) plus a hard cap on entries; add a test. Note it is in-memory only (does not work across instances); document, and ask the user before introducing a shared store. `trust proxy` is only set in production, so `req.ip` is wrong behind a proxy in other environments: verify the deployment.

### Push (SSRF)
`POST /push/subscribe` stores a client-supplied `endpoint` and the server later POSTs to it via `web-push` (HIGH: SSRF primitive). Validate: `https:` only, no private/loopback IPs, and optionally an allowlist of known push-service hosts (fcm.googleapis.com, updates.push.services.mozilla.com, *.notify.windows.com, web.push.apple.com). Validate `keys.p256dh/auth` presence (today missing keys throw a 500). Rate limit `POST /push/test` (spam vector). `unsubscribe` should 400 on a missing `endpoint`.

Risk: item 2; independent verification required.

---

## Phase 4 — Input validation and limits

1. `helpers/pagination.js`: clamp `size` to `[1, 100]`, `page` to integer `>= 0`; anything else falls back to defaults (today `?size=100000` returns everything).
2. Validate query params: `type` in {1,2}, `status` in {pending, paid}, `month` 1-12, `year` sane, and route ids are positive integers (400 otherwise).
3. `validateMovementData` (`helpers/validations.js`) does not check `idMovementType`, `idCategory`, `idWayToPay` existence/type, `status` allowed values, `date` format, `amount` upper bound/precision. Add these; reuse `currencyValidation` and `movementStatus` helpers. Keep error messages in Spanish. Keep the same checks for the update path.
4. Savings: `registerTransaction`/`transferBetweenWallets` do `new Date(payload.date)` with no validity check (Invalid Date reaches the DB); reject invalid dates. `notes` has no max length.
5. Budgets: `amount` must be a positive number; validated in 1.4.
6. `express.json()` for non-MCP routes has no explicit `limit` (`helpers/mcpBodyLimit.js` `parseJson`): set `100kb`.
7. `Movement` Sequelize model declares `status: DataTypes.BOOLEAN` while the column stores text/`'1'`/`'0'` (see `helpers/movementStatus.js`). Do not change the schema; document the mismatch and cover it by tests; ask the user if they want a proper migration to a consistent type.

---

## Phase 5 — Consolidate duplicated endpoints (contract change)

### Verified
- Front consumers of all stats endpoints live only in `front/src/services/movements.js`; the front also sends a useless `?user=` on every call (backend uses the JWT): drop it.
- Removed-candidate service functions are NOT used elsewhere in `back` outside tests (grep). The MCP layer has its OWN implementations in `services/mcpReads.js` (`listMovements`, `getMonthlySummary`, `getCategoryBreakdown`, `getYearSummary`, `getBudgetStatus`, ...). So the same aggregates exist twice (HTTP and MCP) with different date semantics (HTTP uses server-local month; MCP uses UTC via `helpers/utcMonthRange`).

### Duplicates and target

| Current | Problem | Target |
|---|---|---|
| `GET /movements/last-income`, `/last-expense` | Same as `GET /movements?type=1\|2&size=5`; fixed limit 5, flat array, 201 | `GET /movements?type=1\|2&size=N` (+ optional `count=false` skipping `COUNT` and extra joins). Also used to list expenses (`type=2`). |
| `GET /movements/balance`, `/movements-total-and-quantity` | `balance` already computes both types for current+previous month; `total-and-quantity` recomputes one type | `GET /movements/summary?month=&year=` returning income, expense, balance, counts per type, percentage changes, savingsPercentage, exchangeRates |
| `GET /movements/expenses-by-category`, `/monthly-stats` | Same category grouping and ARS conversion code copied 3 times | `GET /movements/breakdown?by=category\|day&type=2&month=&year=&top=` |
| `GET /movements/history-movements` | 12 sequential queries | keep path, accept `year`, ONE query `GROUP BY MONTH(date), currencyCode` |
| `GET /rols`, `/rols/permissions`, `/rols/and-permissions` | `and-permissions` likely makes the other two redundant | confirm with the front (`useRolAndPermissions.js`), then keep two |
| `PUT /users/:id`, `PUT /users/status/:id` | overlap | `PATCH /users/:id` with a field whitelist (status/role need `updateUser`) |
| `GET /users/rols` | unreachable, duplicate of `/rols` | delete |
| `GET /auth/verify-token` vs `GET /users/:id` | two ways to read "me" | add `GET /users/me`; low priority |

### Share code between HTTP and MCP
Extract the aggregation logic (range query, per-currency conversion, category grouping) into one service module used by both `services/movements.js` and `services/mcpReads.js`; keep the UTC-vs-local month difference as an explicit parameter rather than two copies. Do this only after the HTTP consolidation is green, behind the existing MCP tests (`mcpReads.test.js`, `mcpTools.test.js`, `mcpTenancy.test.js`).

### Bug to fix first (failing test)
`getDate()` in `utils/getMonth.js` builds `endOfDayMonth` with `new Date(year, month, -1, 23, 59, 59, 999)`, i.e. the second-to-last day of the month. Movements on the last day of each month are missing from the yearly history. Add a test with a movement on day 31.

### Migration strategy (ask the user)
Default: change front and back in the same PR and delete the old routes. Safer: keep old routes for one release as thin wrappers with a `Deprecation` header and remove them in the next PR. Per AGENTS.md ("no cambies el formato del JSON sin actualizar antes la spec"), propose `specs/009-...` to the user before changing response shapes.

Also unify response status (200 on GET, not 201) and the envelope across these endpoints.

Risk: item 3 (contract). Independent verification required; run front tests and `pnpm build` too.

---

## Phase 6 — Performance

1. **`hasPermission`** (HIGH impact): 3 queries per request including `PermissionRol.findAll()` (full table) filtered in JS. Use `req.user.permissions` from the JWT, or, if Phase 2.4 chose per-request checks, ONE indexed join query. Never a full-table scan.
2. **`getAllMovements` with status filter**: loads every matching row (unpaginated `findAll`) to sum in JS. Replace with `SUM/COUNT/MIN(date)` grouped by `currencyCode` in SQL, then convert with the existing rate helpers.
3. **`GET /notifications`** (HIGH, new): (a) it is a GET with side effects: it sends push notifications and inserts `SentNotification` rows on every call; move dispatch to a job or a POST, keep GET read-only; (b) N+1: two `Movement.sum` per expense category plus a `findOne` per last-month income; replace with grouped queries; (c) `Movement.sum('amount')` adds amounts across currencies without conversion: use the conversion helpers; (d) the "already sent" check is not atomic (race sends duplicates): add a unique index `(idUser, identifier)` (migration, ask first) and insert-or-ignore; (e) pending check only matches `status: 'Pendiente'`, ignoring `'No pagado'`, `'0'`, `'false'`: use `pendingStatusClause()`.
4. **`GET /projections`** (MEDIUM, new): loads ALL movements since 1970 into memory (`sumNetBalanceArs(..., new Date('1970-01-01'), ...)`) and runs 4 sequential queries; the controller has no try/catch. Aggregate in SQL grouped by month/currency/type and run in parallel; add the try/catch.
5. **`services/exchangeRate.js`**: caching exists (15 min, good) but `fetch(url)` has no timeout and no single-flight: when the cache expires, concurrent requests all hit the external API, and a slow upstream blocks requests. Add `AbortSignal.timeout`, share the in-flight promise, and serve stale rates on upstream failure.
6. **Search**: `LIKE %x%` and `Op.substring` on `date`/`detail` can't use indexes. Date terms → range; text → prefix match or FULLTEXT (migration, ask first).
7. **Indexes**: no migration adds an index on `Movements`; InnoDB creates implicit ones for FK columns only if FKs exist, verify with `SHOW INDEX`. Propose `Movements(idUser, idMovementType, date)` (ask first, new migration, never edit old ones). `WalletTransactions` already has indexes.
8. `findAndCountAll` with `include` + `raw: true` inflates `COUNT` through JOINs; drop unneeded includes (see Phase 5 `count=false`).
9. Add `Cache-Control: private, max-age=300` to near-static catalogs (`/categories`, `/way-to-pay`, `/currencies`, `/wallet-presets`).
10. `compression` middleware: new dependency, ask first.
11. `getTotalAmountForMonth` 12 sequential queries → covered in Phase 5.

---

## Phase 7 — Concurrency and data integrity

- **Savings overdraft race** (HIGH, new): `registerTransaction` and `transferBetweenWallets` read balances inside a transaction but without a row lock, then `assertSufficientBalance`. Two concurrent withdrawals both pass the check and overdraw the wallet. Lock the `UserWallet` row (`lock: transaction.LOCK.UPDATE` in `loadWalletRecord`) for write operations; add a test that fires two parallel withdrawals (if the test DB allows; otherwise unit-test the lock option is passed).
- `deleteMovement`/`updateMovement` + linked wallet transactions: verify `linkedMovementSync` paths run in one transaction (they take a `transaction` argument; confirm every caller passes it).
- `MCP confirmWrite`: idempotent already (`already_confirmed`), but check `confirmWrite` marks `confirmed` inside the same transaction that persists the write, so a crash cannot leave a persisted write with a still-pending operation.

Risk: item 4 (concurrency); independent verification required.

---

## Phase 8 — Error handling and response contract

- Add `helpers/asyncHandler.js` and a final error middleware that maps `err.statusCode` (already used by `getAuthenticatedUserId` / ownership helpers / savings) and returns one shape `{ error, message? }` (the code mixes `error`, `message`, English and Spanish).
- Add a catch-all 404 handler. `app.js` registers no error middleware, so CORS rejections (`new Error('Not allowed by CORS')`) fall to Express' default handler, which prints stack traces when `NODE_ENV !== 'production'`; make sure production sets it (see Phase 9).
- GETs return 200 (several return 201); 404 only for "not found"; 500 for unexpected errors (most `catch` blocks return 404 today).
- Controllers returning `error.message` on 500 (`savings`, `userPreferences`, `mcpOAuth`, PATs) leak internals: return a generic message and log the detail with the winston logger instead of `console.error`.
- Do this incrementally: new/touched controllers first; no rewrite of untouched modules in this plan.

---

## Phase 9 — Deployment and operations (ask before each item)

- `Dockerfile`: `CMD ["npm", "start"]` runs `nodemon` in production (`prod` script exists). Use `node ./bin/www` / `npm run prod`, `npm ci --omit=dev`, run as a non-root user, set `NODE_ENV=production`. `node:alpine3.19` is old; pin a maintained LTS tag (verify). Add `.dockerignore` (none exists: `.env`, `node_modules`, `logs` currently get copied into the image context).
- `back/.env` has mode `-rw-rw-rw-` (world-writable): `chmod 600`. It is correctly gitignored.
- Add `GET /health` (DB `authenticate()`) for orchestrator checks; add graceful shutdown (SIGTERM closes server and Sequelize).
- `docker-compose.yml` (dev): `MYSQL_ALLOW_EMPTY_PASSWORD: "yes"` with the port published on all interfaces; bind to `127.0.0.1:` or document that it is dev-only. The `redis` service has no consumer in `back` (grep 0 hits): remove or document. (File currently has uncommitted changes in the working tree; do not touch without asking.)
- Dependencies: check if `express-session` and `express-validator` are really used (grep hits in 3 files each, inspect), remove if dead; run `pnpm audit` and report, do not bulk-upgrade. `debug ~2.6.9` is old.
- Logging: ensure passwords, tokens and Authorization headers never reach winston logs.

---

## Not reviewed in depth (be honest about gaps)
`services/walletPresets`, `currencies`, `mcp/tools/*` write tools (only server wiring and OAuth/PAT/pending ops were read), `helpers/linkedMovementSync.js`, and the front. Savings services were read only for `registerTransaction`/`deleteWallet` and the controller; the rest of `services/savings.js` (transfers, update/delete transaction) deserves a second pass during Phase 7.

## Suggested order
1. Phase 1 (own PR; also include 6.1 `hasPermission` only if trivial).
2. Phase 2 + Phase 3 (security hardening).
3. Phase 4 (validation) and Phase 7 (concurrency).
4. Phase 5 (contract change; needs the user's decision + spec).
5. Phase 6, Phase 8.
6. Phase 9 (ops).

Conventional Commits, reviewable slices (~400 changed lines), tests and docs alongside code. Do not push or open PRs unless the user asks.

## Definition of done per phase
- New tests fail first, then pass; full `back` suite green (`pnpm test` in `/back`); front tests and `pnpm build` green when the front changed.
- `back/API_DOCUMENTATION.md` updated for every changed route.
- Report any skipped or failing check honestly.

## Retiring the legacy movement routes

The six deprecated routes under `/v1/movements` answer with `Deprecation`, `X-Legacy-Route` and `Link`, and every use is logged as `Legacy route used: <METHOD> <path> (use <successor>) client=<user agent>`. Remove them in a later release, once the log shows no calls for a full release cycle. Search the production logs for `Legacy route used` before deleting anything. The web app and the MCP do not call them (checked by search).

**Delete** (verified: nothing else references them, and no test refers to these functions by name):

| Where | What |
|---|---|
| `back/v1/routes/movements.js` | the six `router.get(..., legacyRoute(...), ...)` lines: `/movements-total-and-quantity`, `/balance`, `/last-income`, `/last-expense`, `/expenses-by-category`, `/monthly-stats` |
| `back/controllers/movements.js` and `back/services/movements.js` | `getMovementTotalAndQuantity`, `getLastIncome`, `getLastExpense` (controller and service, and their `module.exports` entries) |
| `back/helpers/legacyRoute.js` and `back/__tests__/legacyRoute.test.js` | the whole helper, once the last legacy route is gone |
| `back/API_DOCUMENTATION.md` | the "Get Movement Totals and Quantity (legacy)" section and the "Legacy movement routes" table |
| this plan | the legacy rows of the consolidation table |

**Keep** (the replacements reuse them):

- `getBalance` (controller and service): it serves `GET /movements/summary`. Only its `/balance` route goes.
- `getExpensesByCategory`: it serves `GET /movements/breakdown?by=category`. Only its `/expenses-by-category` route goes.

**Depends on spec 009:** `getMonthlyStats` (controller and service) and the `by=day` branch of `getBreakdown` are deleted together with the `/monthly-stats` route only if spec 009 decision D-1 is "retire `by=day`". Until that spec is decided, leave them.

**Check after deleting:** the back test suite, a search for each removed name, and that `GET /movements/summary`, `GET /movements?type=1&size=5&count=false` and `GET /movements/breakdown?by=category` still answer as documented.
