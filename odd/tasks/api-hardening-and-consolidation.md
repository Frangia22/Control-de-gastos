# API hardening and consolidation
Objective: close the verified API holes in `docs/plans/api-hardening-and-consolidation.md`. Branch: feat/ledger-ui-consistency. Delivery: ask-on-risk. Runner: `pnpm test` in `back/` (vitest). No new dependencies and no migrations unless the user asks. Do not edit `specs/`.

## Specs
- S1: "`/v1/rols/*` has no auth at all". "`checkToken` on every route". Mutating routes reuse seeder permissions. "Replace `DELETE /delete-permission/:idRol&:idPermission` with `DELETE /rols/:idRol/permissions/:idPermission`". "Guard against deleting a role that still has users and against removing the last admin's permissions."
- S2: "`GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` have no middleware." "`GET /:id`: `checkToken`; allowed when `id === req.user.idUser` or caller has `viewUsers`." "`POST /`: `checkToken` + admin permission." "`PUT /:id`: `checkToken`; self-update allowed but strip `idRol` and `status` unless caller has `updateUser`." "`DELETE /:id`: `checkToken` + admin permission; validate every id is a positive integer, cap batch size, forbid deleting yourself and the last admin." "`PUT /status/:id`: whitelist body to `{ status }`." "`GET /users/rols` is unreachable ... delete route + controller + service function." "`createUser` bug: `findEmailExists.lenght`". "`updateUser` password change: also require the new password to pass `validatePassword`."
- S3: "`POST /movements` takes `idUser` from the body". "Add `checkToken`; use `getAuthenticatedUserId(req)`; ignore body `idUser`. Change the signature to `createMovement(movementData, userId)`". "The front `createIncome` sends NO `Authorization` header."
- S4: "`PUT /budgets/:id` and `DELETE /budgets/:id`" scoped by `{ id, idUser }`; "return 404 when not owned." "`createBudget`: whitelist `{ idCategory, amount }`, validate `amount > 0`, category exists, and use the existing `upsertBudgetForUser`."
- S5: Front calls without `Authorization`: "`front/src/services/rolsAndPermissions.js` (all fetches)", "`services/movements.js` `createIncome`/`createExpense`", "`services/wayToPay.js`". "Prefer one shared `authFetch` helper".
- S6: "default = `checkToken` for categories/way-to-pay ... admin-only for permissions."
- S7: "`controllers/users.js` (`getOneUser`, `getRols`) and most of `controllers/rols.js` do `throw new Error(error)`". "Replace with a response".
- S8: Rate limit `POST /auth`, `/auth/sing-up`, `/auth/reset-password`, `/auth/forgot-password`. "Also key login attempts by account".
- S9: "Return one generic 401 for login and a neutral 200 for reset."
- S10: "`signUp` and `resetPassword` do not call `validatePassword`" and "`signUp` does not validate email format." "Apply the same policy to all three entry points, plus `updateUser.newPassword`."
- S11: Stale JWT. "Ask the user: (a) check `User.status` + role on every request ... or (b) short access token + refresh."
- S12: Reset token "Sign with an `aud: 'password-reset'` claim", "reject that audience in `checkToken`", "make it single-use".
- S13: "`tls: { rejectUnauthorized: false }`" "Remove, or gate behind an explicit dev-only env flag." "stop `console.log(error)` of mail errors."
- S14: "`GET /auth/verify-token?token=`" "Support the `Authorization` header and migrate the front; keep the query form only for backward compat".
- S15: "`signUp` hardcodes `idRol: 2`" "resolve the default role by name from the seeders".
- S16: "Route names are swapped: `/reset-password` sends the email and `/forgot-password` applies the new password". "Rename only together with the front change; otherwise document."
- S17: "`sing-up` typo: add `/sign-up` as the canonical route and keep the old one as alias."
- S18–S27: Phase 3 OAuth, rate limiter, and push SSRF. Issuer URL and a shared rate-limit store need a user decision.
- S28–S33: Phase 4 validation and limits. Movement `status` column type change needs a user decision; document the mismatch only.
- S34–S35, S37: Phase 5 contract consolidation. "propose `specs/009-...` to the user before changing response shapes." Do not edit `specs/` and do not change JSON shapes until that spec exists.
- S36: "`getDate()` ... `new Date(year, month, -1, ...)` ... the second-to-last day of the month." "Add a test with a movement on day 31."
- S38–S47: Phase 6 performance. Unique index, FULLTEXT, Movements index, and `compression` need a user decision first.
- S48–S50: Phase 7 wallet row lock, linked-movement transaction, `confirmWrite` atomicity.
- S51–S54: Phase 8 error middleware and response contract, incremental on touched controllers.
- S55–S59: Phase 9 deployment. "ask before each item." "`docker-compose.yml` ... do not touch without asking."

## Tasks
- [x] T1 S1-S7 inline: authorization holes, front auth headers, API docs. Back suite 342 tests, 3 failures fixed (mcpTools signature, mcpBudget ownership). Front createIncome/wayToPay/roles auth tests green.
- [x] T2 S8-S10, S12-S17 inline: auth abuse. Commits 33635cb, 24170d0, 2397a70, 3cf187d, 4fe1ea2. S11 resolved without refresh tokens: `checkToken` reads role and status from the database on every request (7296b1a).
- [ ] T3 S18-S22, S24-S27 inline: OAuth/push. S18-S20 and S23 done (33635cb). Push SSRF, shared store and issuer env name still open.
- [ ] T4 S28 done (pagination clamp). S32 done. S29-S31 and S33 not started. Document status mismatch still open.
- [x] T5 S36 inline: `getDate` includes day 31 (`back/__tests__/getDate.monthEnd.test.js`). S34-S35 and S37 follow spec 009 (draft in `specs/009-finance-tracking-breakdown-contract/`).
- [x] T6 S38-S43, S45-S46 inline: summary and compact latest-N (4ec93b9), dashboard on one request (bd454f7), notifications in fixed queries (98b6b4d), projections grouped in SQL (789c43e), exchange-rate timeout and single flight (7d69cda). Index and `compression` items still need the user.
- [ ] T7 S48-S50 inline: concurrency. Last-admin check decided under a lock (90ce65a, 9ae300e) and rate-limit counters atomic (24170d0). Wallet row lock, linked-movement transaction and `confirmWrite` atomicity still open.
- [ ] T8 S51-S54 inline: error contract. Only the touched paths answer 503 on a database failure (`checkToken`, `hasPermission`, `verify-token`). The global error middleware is still open.
- [ ] T9 S55-S59 blocked: ask before each deployment item. Done with the user's go-ahead: Dockerfile, `.dockerignore`, lockfile (430d31c), expired-data purge (326c865), uniqueness migration `20261212000001` (500caf2, not applied). `docker-compose.yml` untouched.

## Log
- L1 (2026-12-11): "Implementa @docs/plans/api-hardening-and-consolidation.md y reporta qué S# cubrio"
- Assumptions: reuse `viewRols`/`createRol`/`updateRol`/`deleteRol`/`viewPermissions`/`createUser`/`updateUser`/`deleteUser` (no `manageRoles` seeder). Batch cap for user delete is 20. Categories and way-to-pay use `checkToken` (plan default). Permissions stay admin-only via `viewPermissions`. Self-update strips `idRol` and `status` when the JWT `permissions` array does not include `updateUser`.
- L2 (2026-12-11): T1 and S36 and S28 implemented. `size` above 100 clamps to 100; invalid size falls back to 5. No commit.
- L3 (2026-12-11): "1 creo que el access token corto con refresh puede funcionar mejor, caso contrario dimelo, 2 mismo cambio, colocando una tag o algo que indique que las rutas son legacy, 3 renombra como seria correcto y documenta la forma correcta, 4 si, 5 autorizo migracion teniendo precaucion de no romper nada, 6 si a lo que sugieres con los indices y busqueda por prefijo, 7 lo pasamos a redis, 8 solo health, chmod y borrar express-session y express-validator, si hay algo mas que consideras oportuno hacerlo puedes llevarlo a cabo"
- Decision: S11 is not implemented. Recommendation: do not add refresh tokens yet. A short access token does not revoke one already issued, and login, WebAuthn and the front would have to store and rotate a second secret.
- L4 (2026-12-11): Implemented S8–S10, S12–S20, S23, S32, health, chmod 600 on back/.env, removed express-session and express-validator, added ioredis. Migration `20261211000001` is written and not applied. Search is prefix. Phase 5 consolidation, push SSRF, wallet locks and the error middleware are still open.
- L5 (2026-12-12): Reconciled the task list with the code and commits (PR #11 and the follow-up PR). Not applied anywhere but the dev database: migrations `20261211000001` and `20261212000001`. Open work: push SSRF, wallet locks and linked-movement transaction, global error middleware, spec 009 decision, removal of the legacy movement routes once the log shows no calls, and the production checks (backup, Admin permissions, `/health`, a push in a browser).
