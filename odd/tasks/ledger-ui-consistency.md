# Ledger UI consistency across pages
Objective: apply the movements "ledger" UI/UX/A11y/responsive style to every other app page. Branch: feat/ledger-ui-consistency. Delivery: ask-on-risk. Runner: `pnpm test` (vitest) in front/.

## Specs
- S1: "incorporar el mismo estilo de UI/UX/A11y que implementamos en ingresos y egresos al resto de pages para que queden todas iguales y que sean bien responsive"
- S2: One money formatter (`formatMoney`, es-AR, tabular-nums) replaces local Intl/toLocaleString copies.
- S3: Shared PageHeader, PageContainer, FloatingAction used by Dashboard, Budgets, Savings, AiConnections; content never hidden behind the bottom bar.
- S4: ConfirmSheet replaces `window.confirm`; one Notice/toast using ft- tokens.
- S5: Missing error states with retry (Dashboard categories, AiConnections, Account saveError, AiOAuthConsent loading).
- S6: Savings and Account aligned (no icon tile, FloatingAction, sheets).
- S7: Users and Config usable on mobile (h1, list, empty/error, 44px actions).
- S8: Auth (Sign, ForgotPassword), 403 and 404 follow the same system: theme tokens (light and dark), shared AuthShell/StatusPage, no security claims, no gradients/blur, 44px targets, accessible errors. User: "Sí, seguí con el paso 7".
- Out of scope: Home landing.

## Tasks
- [x] T1 S2 inline: formatMoney everywhere (269 tests green)
- [x] T2 S3 inline: PageHeader/PageContainer/FloatingAction (274 tests green; eyebrows and violet icon tile removed)
- [x] T3 S4 inline: ConfirmSheet + Notice (282 tests green; Popups got `tone`, auth pages keep className until deferred T7)
- [x] T4 S5 inline: error/retry gaps (287 tests green; Account.saveError intentionally has no retry, it is a form submit error)
- [x] T5 S6 inline: Savings + Account (289 tests green; Card is now shadow-free app-wide, Savings kept its Modal sheets since Modal is already a native dialog)
- [x] T6 S7 inline: Users + Config (302 tests green, build ok; legacy components/Card.jsx removed; Table/Filters kept, still used by MovementList)
- [x] T7 S8 inline: Auth + 403/404 (327 tests green, build ok, screenshots checked at 390x844 and 1280x800)
- [x] T8 fix: cards without breathing room (329 tests green): Pico `.grid` row-gap 0 beat Tailwind gap-*; now `:where(.grid)`. Savings detail hides floating "Nueva wallet", destructive action separated.
- [x] T9 fix: bottom bar labels overlapped at 375px (331 tests green, checked in a 375px render): `shortLabel` in nav config, bounded label span

## Log
- L1 (2026-12-05): "Deberiamos incorporar el mismo estilo de UI/UX/A11y que implementamos en ingresos y egresos al resto de pages para que queden todas iguales y que sean bien responsive. Ya que ahora las pages no son consistentes a nivel UI/UX/A11y"
- L2 (2026-12-05): "Sí, hacé del 1 al 6 primero"
- L3 (2026-12-05): "Sí, seguí con el paso 7"
- Evidence T7: screenshots showed Pico leaking onto buttons and a green check on inputs outside `.ft-app`; fixed by adding `ft-app` to AuthShell/StatusPage and dropping `aria-invalid="false"`.
- L4 (2026-12-05): "Le falta como aire a las cards" (screenshot of Savings wallet detail on mobile)
- L5 (2026-12-05): "Sí, arreglá también la barra de navegación inferior"
