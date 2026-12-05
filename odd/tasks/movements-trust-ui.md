# Movements trust UI (Ingresos / Egresos, mobile)

Objective: evolve the Ingresos and Egresos pages into a ledger-style, trustworthy mobile UI (bank / virtual-wallet feel) inside the existing teal + token identity.
Branch: feat/mcp-ui-pwa. Delivery: work-unit commits on the branch (~400 lines each), no push. Strategy: ask-on-risk.
Test runner: `pnpm vitest run <file>` from `front/`. Spec 004 (wave 3.2) governs; PRODUCT.md at `front/PRODUCT.md`.

## Specs

S1. Direction: "Libro mayor, no dashboard de tarjetas con icono." The amount is the protagonist, formatted es-AR (`$ 29.118,00`), tabular numerals, explicit sign (−/+).
S2. Summary: one block with the period total; the number of movements is a secondary datum. It replaces the two same-size cards.
S3. List: grouped by day ("Hoy", "Ayer", "15 ago"), amount aligned right, sign −/+ in the amount. Expenses show the status (Pagado, Pendiente, No pagado) with text, not only color. Red/green reserved for semantics; teal for actions.
S4. Primary action in the thumb zone: "Agregar egreso" / "Agregar ingreso", anchored above the bottom bar (instead of the header button on mobile).
S5. Form sheet: Monto first and large, numeric keyboard. Today's date and the last payment method by default. The button confirms what it does: "Guardar egreso · $ 1.000". After saving, the new row is highlighted.
S6. Detail sheet: amount as the main figure; Editar is primary; Eliminar is separate and asks for confirmation naming the movement: "¿Eliminar «Supermercado» por $ 29.118,00? No se puede deshacer".
S7. Typography: one neutral UI face with `tabular-nums`, "sin Ubuntu ni Google Fonts" (system stack). Radii 12px, elevation by border only, more vertical air.
S8. Rejected: icon-tile cards, gradients, neon, gamification and any security claim (no seals, locks, "seguridad bancaria").
S9. Scope: summary, list, form sheet, detail sheet, states (cargando, vacío, sin resultados de búsqueda, error), the toast, and consistency fixes in the desktop table ("Search" → "Buscar", placeholder). Untouched: bottom bar, sidebar and shell. No change to business logic or rules.
S10. Constraints: WCAG 2.1 AA, 44px targets, `prefers-reduced-motion`, light and dark, no new dependencies, TDD, neutralize Pico where it conflicts. The list shows category only if the API returns it.
S11. Finish: document the resulting system in `front/DESIGN.md` so Presupuestos, Ahorros and Cuenta inherit it.

## Tasks

- [x] T1 (S1, S7) Typography: system stack, drop Ubuntu / Google Fonts, `tabular-nums`. Route: inline. Commit: c47e484
- [x] T2 (S1, S3, S5, S6) `formatMoney` helper (es-AR, currency-aware, optional sign) + tests. Route: inline. Commit: b750ee9
- [x] T3 (S2) Single period-summary block replacing the two cards. Route: inline. Commit: b750ee9
- [x] T4 (S3) Day-grouped ledger list with signed amounts and status chip. Route: inline. Commit: b750ee9
- [x] T5 (S4) Sticky primary action above the bottom bar. Route: inline. Commit: b750ee9
- [x] T6 (S5) Form sheet: big amount first, numeric keyboard, defaults, button with amount, row highlight after save. Route: inline. Commit: b750ee9
- [x] T7 (S6) Detail sheet: amount hero, Eliminar separate with confirmation. Route: inline. Commit: b750ee9
- [x] T8 (S9) Desktop table copy fixes and states pass. Route: inline. Commit: b750ee9
- [x] T9 (S10) Verification: suite, build, real captures at 390px light/dark, detector, finish review. Route: inline. Commit: c47e484, b750ee9
- [x] T10 (S11) DESIGN.md documenting the system. Route: inline. Commit: see docs(design) commit

Route declaration: all inline; no Writer trigger (units depend on each other and share files); no Mapping trigger (code already mapped).
Risk: T7 touches item 3? No: it adds a confirmation before an existing delete, endpoint untouched. Risk: none for T1-T10 (presentation only).

## Log

L1 (2026-12-04, user): "Usando la skill impeccable deberiamos afinar la UI/UX/A11y de la page ingresos y egresos principalmente en mobile, hay que ajustar los modales que los botones no sean tapados por el toolbar, que el input del buscador no pierda el focus con cada tecla que se presiona, revisar skeleton y lo que se pueda mejorar."
L2 (2026-12-04, user): "El modal no queda [Image #3] antes con la mitad del boton tapado incluso era mejor que ahora. El input del buscador tiene dos lupas. Le falta confianza a la UI debe bien estilo a un banco o billetera virtual debe generarte confianza, seguridad"
L3 (2026-12-04, user): "Sí, confirmo las cuatro, implementá" (four open decisions: bottom-anchored action, system typography replacing Ubuntu app-wide, day-grouped list, −/+ signs).
L4: Done before this document (uncommitted on the branch): F1-F6 fixes, Pico dialog/search reset, `front/PRODUCT.md`. Committed as the first units of this feature.
L5: Found: `handleDelete` deletes immediately with no confirmation (S6 closes that). List amounts are always formatted as ARS even for other currencies; `currencyCode` exists per row (S1 uses it).
L6 (2026-12-04): Verified with real 390px captures (light/dark): list, form sheet, detail sheet, delete confirmation. Fixed from captures: detail rows misaligned by Pico dt/dd margins, ISO date in detail (now dd/mm/yyyy), Eliminar colour. 254 tests, build and detector clean. Engram mirror pending (mem_save blocked by auto-mode hook).
