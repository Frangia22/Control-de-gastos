# Plan — Spec 008: Dashboard con «Por pagar»

> Spec: [spec.md](./spec.md) · Tareas: [tasks.md](./tasks.md)

## Hallazgos del código (verificados)

| Hallazgo | Dónde | Consecuencia |
|----------|-------|--------------|
| `getAllMovements` acepta `page`, `size`, `search`, `type`; por defecto filtra `idMovementType = 1` (**Ingreso**; Egreso es 2) y `idUser`. Verificado en la base local: tipo 1 = Ingreso, tipo 2 = Egreso | `back/services/movements.js:30-36` | El filtro `status` se suma al `where` existente, aditivo |
| Ordena por `date DESC` con `raw: true` y devuelve `PaginateData(...)` | `back/services/movements.js:58-66` | Con `status=pending` el orden pasa a `ASC`; sin `status` no se toca |
| **El modelo declara `status` como `BOOLEAN`, pero la columna real es `VARCHAR(255)`** y la web guarda texto: `Pagado`, `Pendiente`, `No pagado` | `back/models/movement.js:41` contra `back/migrations/20240218202036-create-movements.js:42` y `front/src/components/movements/movementConfig.ts:59-61` | **Error de la spec original.** `where status = false` en MySQL castea el texto a 0, así que `Pagado`, `Pendiente` y `No pagado` coinciden todos. Base local: 508 egresos, todos `Pagado`, y el filtro devolvía 507 «pendientes» |
| El MCP escribe `status` como booleano (`true` por defecto) en esa misma columna | `back/services/mcpWriteExecutor.js:45`, `back/mcp/server.js:33` | Conviven dos representaciones: texto de la web y `1`/`0` del MCP. El filtro y el badge deben entender ambas |
| Los tests del filtro usan filas con `status` booleano | `back/__tests__/movements.statusFilter.test.js` | Por eso pasaban con datos reales rotos. Hace falta un test con texto real |
| El front convierte con `Boolean(row.status)` y `paymentStatus` solo acepta `boolean`/`0`/`1` | `front/src/services/movements.js` (`getPendingExpenses`), `front/src/utils/mapDashboardViewModel.ts:38` | `Boolean('Pendiente')` es `true` (aparece pagado) y `'Pagado'` da `undefined` |
| Ingresos tienen `status` nulo (70 filas locales) | base local | Ni pagado ni pendiente; el filtro de estado se usa solo con egresos |
| `getAllMovements` ya incluye `status` en `attributes` | `back/services/movements.js:39` | No hay que cambiar atributos |
| El controlador responde `201` si hay filas y `200` con `{ message, dataRow: [] }` si no | `back/controllers/movements.js:14-24` | Quirk existente. **No cambiarlo**: el front actual depende de esa forma. El `summary` debe viajar también en la respuesta vacía |
| `getMovementTotalAndQuantity` calcula mes actual y mes anterior con `fetchMovementsInRange` | `back/services/movements.js:98-130` | No sirve para «todo lo pendiente». Reutilizar solo `getRatesForConversion` y `sumMovementsByTypeInArs` |
| `mapDashboardViewModel` hace `String(row.status)` | `front/src/utils/mapDashboardViewModel.ts:46` | Produce `"true"`/`"false"`; el badge debe leer el booleano |
| `Dashboard.tsx` usa `LoadingSkeleton` genérico de 4 líneas, no `SkeletonDashboard` | `front/src/pages/Dashboard.tsx`, `front/src/components/ui/LoadingSkeleton.tsx` | RF-5 unifica en un solo skeleton |
| `SkeletonDashboard.jsx` describe tarjetas con ícono y tablas | `front/src/components/skeletons/SkeletonDashboard.jsx` | Desactualizado; se reescribe |
| Existe un mapa de colores `Pagado` / `Pendiente` / `No pagado` en el front | Origen **no verificado** | T-03 debe ubicarlo antes de crear un badge nuevo, y reutilizarlo si cabe |

## Contrato (RF-1, RF-2)

`GET /v1/movements?type=1&status=pending&page=0&size=3`

```json
{
  "dataRow": [ { "id": 41, "date": "2026-10-12", "detail": "Alquiler", "amount": 80000, "currencyCode": "ARS", "status": false } ],
  "totalItems": 5,
  "totalPages": 2,
  "currentPage": 0,
  "summary": {
    "count": 5,
    "totalArs": 235000,
    "oldestDate": "2026-10-12",
    "overdueCount": 4,
    "conversionStatus": "ok"
  }
}
```

- `summary` solo aparece cuando viene `status`. Sin `status`, la respuesta no cambia.
- `summary` se calcula sobre **todo** el conjunto filtrado, no sobre la página.
- `conversionStatus: "unavailable"` → `totalArs: null`.
- Vacío: `{ "message": "there are no movements", "dataRow": [], "summary": { "count": 0, "totalArs": 0, "oldestDate": null, "overdueCount": 0, "conversionStatus": "ok" } }`.
- `status` inválido → `400 { "error": "Estado inválido. Usá pending o paid." }`.

## Módulos

| Pieza | Cambio |
|-------|--------|
| `back/services/movements.js` | `getAllMovements`: parseo de `status`, `where`, orden condicional. Nueva `getStatusSummary(userId, type, status)` que reutiliza `getRatesForConversion` y `sumMovementsByTypeInArs` |
| `back/controllers/movements.js` | Pasa `summary` también en la respuesta vacía; `400` por `status` inválido |
| `back/API_DOCUMENTATION.md` | Documenta `status` y `summary`, referenciando esta spec |
| `front/src/services/movements.js` | `getPendingExpenses({ size })` |
| `front/src/hooks/usePendingExpenses.ts` | Nuevo. Estados `loading`, `error`, `data`, `retry` |
| `front/src/types/dashboard.ts` | Tipos `PendingSummary` y `PendingExpenseItem` |
| `front/src/components/dashboard/PendingExpenses.tsx` | Nuevo. Bloque «Por pagar» |
| `front/src/components/dashboard/RecentMovements.tsx` | Badge de estado en egresos |
| `front/src/components/dashboard/DashboardSkeleton.tsx` | Nuevo, reemplaza a `SkeletonDashboard.jsx` y al uso de `LoadingSkeleton` en `Dashboard.tsx` |
| `front/src/pages/Dashboard.tsx` | Integra bloque y skeleton; ajusta headings |
| `front/src/components/dashboard/MonthlySummary.tsx` | Heading `h1`, deltas con texto |
| `front/src/components/ExpenseCategoryChart*` | Alternativa textual accesible |

## Diseño del bloque (mobile-first, 375 px)

```
┌───────────────────────────────┐
│ Por pagar                     │  ← h2
│ $235.000                      │  ← text-3xl, tabular-nums
│ 5 gastos · el más antiguo:    │
│ 12 de octubre                 │
│ 4 atrasados                   │  ← texto + ícono, no solo color
│ ─────────────────────────     │
│ Alquiler        12 oct $80.000│  ← 3 más antiguos, wrap
│ Expensas        03 nov $45.000│
│ Ver todos                  →  │  ← min-h-touch (44px)
└───────────────────────────────┘
```

- Una sola columna; desde `sm` puede ocupar el ancho completo, sin tablas.
- `<section aria-labelledby>`; el total, la cantidad y el estado se leen como una sola frase.
- Cuatro estados visuales: con pendientes, «Todo al día», error con «Reintentar», sin cotización.
- Estado de error con `role="alert"`; estado de carga cubierto por el skeleton.

## Tests

Backend (`back/`, `./node_modules/.bin/vitest run <archivo>`):
- `status=pending` devuelve solo `status=false` de varios meses, más antiguo primero.
- `summary.count` es el total filtrado aunque `size=1`.
- Sin `status`: respuesta idéntica a la actual (test de no regresión).
- `status` inválido → `400` y no consulta la base.
- Aislamiento: no aparecen pendientes de otro usuario.
- Sin cotización → `totalArs: null`, `conversionStatus: "unavailable"`.
- Mezcla ARS y USD convierte correctamente.

Frontend (Vitest + Testing Library, como `Dashboard.test.tsx`):
- `PendingExpenses` en sus cuatro estados; el error no dice «Todo al día».
- Los detalles largos hacen wrap; el enlace tiene nombre accesible.
- Badge «Pagado» / «Por pagar» desde el booleano.
- `DashboardSkeleton` tiene `aria-busy` y texto accesible.
- Verificación manual a 375 px y con `prefers-reduced-motion` (checklist spec 004).
