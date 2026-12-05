# Tareas — Spec 008: Dashboard con «Por pagar»

> Spec: [spec.md](./spec.md) · Plan: [plan.md](./plan.md)
> Implementar en este orden. Test rojo antes del código de cada tarea. Un commit por tarea, conventional commit, sin coautor.
> Antes de empezar: leer `docs/constitution.md` y `specs/004-finance-tracking-ui-ux/a11y-checklist.md`. No modificar archivos de `specs/`.
> Identificadores en inglés; textos al usuario en español. Sin dependencias nuevas.
> Backend: `./node_modules/.bin/vitest run <archivo>` desde `back/`. Frontend: el runner de `front/` con `pnpm`.

## Bloque A — Backend

- [x] **T-01** `getAllMovements`: filtro `status` (`pending` | `paid`), orden ascendente con `pending`, `400` ante valor inválido
  - **RF:** RF-1
  - **Hecho cuando:** sin `status` la respuesta es idéntica a la actual, `pending` devuelve solo `status=false` de varios meses, y un valor inválido da `400` sin consultar.
- [x] **T-02** `summary` agregado (`count`, `totalArs`, `oldestDate`, `overdueCount`, `conversionStatus`), también en la respuesta vacía; documentar en `back/API_DOCUMENTATION.md`
  - **RF:** RF-2
  - **Hecho cuando:** `summary.count` es el total filtrado con `size=1`, sin cotización da `totalArs: null`, y `overdueCount` usa «hoy» en `America/Argentina/Buenos_Aires`.

## Bloque B — Frontend

- [x] **T-03** Servicio `getPendingExpenses`, tipos y hook `usePendingExpenses`. Ubicar primero el mapa `Pagado` / `Pendiente` / `No pagado` del front y reportar su origen
  - **RF:** RF-3, RF-4
  - **Hecho cuando:** el hook expone `loading`, `error`, `data` y `retry`, y un fallo de red no se confunde con «sin pendientes».
- [x] **T-04** Componente `PendingExpenses` mobile-first con sus cuatro estados
  - **RF:** RF-3
  - **Hecho cuando:** los cuatro estados tienen test, el error no muestra «Todo al día», sin cotización no se muestra `$0`, y a 375 px no hay overflow.
- [x] **T-05** Badge «Pagado» / «Por pagar» en `RecentMovements`, derivado del booleano
  - **RF:** RF-4
  - **Hecho cuando:** el texto aparece sin depender del color y no se usa `String(status)`.
- [x] **T-06** `DashboardSkeleton` que replica el layout real; reemplaza a `SkeletonDashboard.jsx` y al uso de `LoadingSkeleton` en `Dashboard.tsx`
  - **RF:** RF-5
  - **Hecho cuando:** tiene `aria-busy` y «Cargando resumen», apaga la animación con `prefers-reduced-motion`, y no queda el skeleton viejo sin uso.
- [x] **T-07** Integrar bloque y skeleton en `Dashboard.tsx` (bloque debajo del Balance, carga en paralelo)
  - **RF:** RF-3, RF-5
  - **Hecho cuando:** el Balance se renderiza sin esperar a «Por pagar» y no hay salto de layout al llegar los datos.

## Bloque C — A11y y UX

- [x] **T-08** Headings (`h1` «Resumen de <mes>») y deltas con texto «subió» / «bajó» en `MonthlySummary`
  - **RF:** RF-6
  - **Hecho cuando:** el orden de headings no salta niveles y el sentido del delta se lee sin ver colores.
- [x] **T-09** Alternativa textual del gráfico de categorías y reemplazo del aviso «aunque sean de otro mes»
  - **RF:** RF-6
  - **Hecho cuando:** hay lista o tabla accesible con categoría, monto y porcentaje, y cada ítem reciente muestra su fecha.

## Bloque D — Corrección (status es texto, no booleano)

- [x] **T-11** Backend: reemplazar `status: false/true` por una comparación de texto (`Pendiente`, `No pagado`, `0` / `Pagado`, `1`) en `getAllMovements` y en el `summary`. Probar contra la base local, no solo con mocks
  - **RF:** RF-1, RF-2
  - **Riesgo:** ítem 3 (contrato consumido por el front). Commit propio.
  - **Hecho cuando:** los tests usan filas con `status` en texto, el conteo de pendientes locales coincide con `SELECT COUNT(*) ... WHERE status IN (...)`, y los 508 egresos `Pagado` ya no aparecen como pendientes.
- [x] **T-12** Frontend: una función `normalizePaymentStatus` usada por `getPendingExpenses`, `mapDashboardViewModel` y el badge; elimina `Boolean(row.status)`
  - **RF:** RF-3, RF-4
  - **Hecho cuando:** `'Pagado'` → pagado, `'Pendiente'` y `'No pagado'` → por pagar, y un valor desconocido no se muestra como pagado.

## Cierre

- [x] **T-10** Verificación final: suite completa de back y front, `pnpm` build del front, revisión a 375 px, claro y oscuro, `prefers-reduced-motion`, checklist de a11y de la spec 004. Reportar lo observado
  - **RF:** RNF-1 a RNF-5
  - **Hecho cuando:** todo pasa y se informa cualquier check que no se haya podido correr.
  - **Verificado:** suites back y front, build y tipos del código de esta spec, axe del Dashboard y revisión del código; en el celular, el usuario confirmó que el dashboard se ve bien. No se comprobó de forma explícita el modo claro ni `prefers-reduced-motion`.
