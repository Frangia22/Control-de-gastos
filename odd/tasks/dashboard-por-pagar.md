# Dashboard «Por pagar»

Objective: implement spec 008 tasks T-01 through T-10 (pending expenses on the dashboard).
Branch: feat/mcp-ui-pwa. Delivery: one conventional commit per task, no push.
Test runner: `./node_modules/.bin/vitest run <file>` from `back/` and from `front/`.

## Specs

S1 (T-01, RF-1). `getAllMovements`: filtro `status` (`pending` | `paid`), orden ascendente con `pending`, `400` ante valor inválido. Hecho cuando: sin `status` la respuesta es idéntica a la actual, `pending` devuelve solo `status=false` de varios meses, y un valor inválido da `400` sin consultar.

S2 (T-02, RF-2). `summary` agregado (`count`, `totalArs`, `oldestDate`, `overdueCount`, `conversionStatus`), también en la respuesta vacía; documentar en `back/API_DOCUMENTATION.md`. Hecho cuando: `summary.count` es el total filtrado con `size=1`, sin cotización da `totalArs: null`, y `overdueCount` usa «hoy» en `America/Argentina/Buenos_Aires`.

S3 (T-03, RF-3, RF-4). Servicio `getPendingExpenses`, tipos y hook `usePendingExpenses`. Ubicar primero el mapa `Pagado` / `Pendiente` / `No pagado` del front y reportar su origen. Hecho cuando: el hook expone `loading`, `error`, `data` y `retry`, y un fallo de red no se confunde con «sin pendientes».

S4 (T-04, RF-3). Componente `PendingExpenses` mobile-first con sus cuatro estados. Hecho cuando: los cuatro estados tienen test, el error no muestra «Todo al día», sin cotización no se muestra `$0`, y a 375 px no hay overflow.

S5 (T-05, RF-4). Badge «Pagado» / «Por pagar» en `RecentMovements`, derivado del booleano. Hecho cuando: el texto aparece sin depender del color y no se usa `String(status)`.

S6 (T-06, RF-5). `DashboardSkeleton` que replica el layout real; reemplaza a `SkeletonDashboard.jsx` y al uso de `LoadingSkeleton` en `Dashboard.tsx`. Hecho cuando: tiene `aria-busy` y «Cargando resumen», apaga la animación con `prefers-reduced-motion`, y no queda el skeleton viejo sin uso.

S7 (T-07, RF-3, RF-5). Integrar bloque y skeleton en `Dashboard.tsx` (bloque debajo del Balance, carga en paralelo). Hecho cuando: el Balance se renderiza sin esperar a «Por pagar» y no hay salto de layout al llegar los datos.

S8 (T-08, RF-6). Headings (`h1` «Resumen de <mes>») y deltas con texto «subió» / «bajó» en `MonthlySummary`. Hecho cuando: el orden de headings no salta niveles y el sentido del delta se lee sin ver colores.

S9 (T-09, RF-6). Alternativa textual del gráfico de categorías y reemplazo del aviso «aunque sean de otro mes». Hecho cuando: hay lista o tabla accesible con categoría, monto y porcentaje, y cada ítem reciente muestra su fecha.

S10 (T-10, RNF-1 a RNF-5). Verificación final: suite completa de back y front, `pnpm` build del front, revisión a 375 px, claro y oscuro, `prefers-reduced-motion`, checklist de a11y de la spec 004. Reportar lo observado. Hecho cuando: todo pasa y se informa cualquier check que no se haya podido correr.

## Tasks

- T1 S1 inline done — `4e32d3b`. RED: 4 failed. GREEN: 5 passed in `back/__tests__/movements.statusFilter.test.js`.
- T2 S2 inline done — `96e9daa`. summary on the filtered set, including the empty body. RED: 5 failed. GREEN: 10 passed.
- T3 S3 inline done — hook `loading`, `error`, `data`, `retry`. RED: missing module. GREEN: 3 passed in `front/src/hooks/usePendingExpenses.test.ts`.
- T4 S4 inline done — four states in `PendingExpenses.test.tsx`. RED: missing module. GREEN: 5 passed.
- T5 S5 inline done — badge text from the boolean. RED: `status: false` became `undefined` and «Por pagar» was missing. GREEN: mapper 4 and RecentMovements 1.
- T6 S6 inline done — `DashboardSkeleton` replaces `SkeletonDashboard.jsx` and the dashboard `LoadingSkeleton`. RED: missing module. GREEN: skeleton test plus existing Dashboard tests.
- T7 S7 inline done — pending block under the balance, fetched in parallel. RED: heading «Por pagar» missing. GREEN: Dashboard tests 5 passed.
- T8 S8 inline done — h1 «Resumen de <mes>», Balance as h2, deltas say subió or bajó. RED: h1 was Balance and the delta was only a sign. GREEN: the new dashboard test.
- T9 S9 inline done — category table plus a dated recent item and the clearer month note. RED: no table and the old «aunque sean de otro mes» copy. GREEN: chart test and Dashboard tests.
- T10 S10 inline done — back 297/297, front 146/146, `pnpm build` exit 0. Not run: real 375 px, light/dark contrast, reduced-motion in a browser, VoiceOver.

## Log

L1. Implementa specs/008-finance-tracking-dashboard-pending/tasks.md de T0 a T10 y reporta qué S# cubrio

L2. 2026-12-04. Tasks in the spec file are T-01..T-10; there is no T-00. Expense type in code is `idMovementType = 2` (seeder: Ingreso=1, Egreso=2). Pending expenses will request `type=2`. The plan example uses `type=1`; that example disagrees with the seeder and with `getLastExpense`.

L3. 2026-12-04. Map `Pagado` / `Pendiente` / `No pagado`: color classes in `front/src/components/ButtonsTable.jsx` (`statusStyles`); option list in `front/src/components/movements/movementConfig.ts` (`expenseStatusOptions`) and a duplicate in `MovementForm.tsx`. It is the expense form vocabulary, not the API boolean. Dashboard badge will say «Por pagar», so that map is not reused.
