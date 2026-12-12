# Spec 009 — Finance Tracking: un solo contrato para el desglose de gastos

> **Estado:** `BORRADOR` — pendiente de aprobación. No se toca código hasta decidir D-1, D-2 y D-3 (regla del proyecto: no cambiar un formato de respuesta sin actualizar antes la spec).
> **Gobernanza:** [specs/README.md](../README.md)
> **Base:** [spec 002](../002-finance-tracking-multimoney/spec.md) (monedas y conversión a ARS) · [spec 007](../007-finance-tracking-mcp-v3/spec.md) (`getCategoryBreakdown` del MCP) · fase 4 de `docs/plans/api-hardening-and-consolidation.md`
> **No reemplaza** ninguna spec. Cierra el punto «el desglose tiene dos formas distintas» que quedó abierto al consolidar `/movements`.

## Contexto y objetivo

`GET /v1/movements/breakdown` despacha a dos controladores que responden formas distintas, y el desglose por categoría existe además en una tercera forma en el MCP. Un cliente que quiera «cuánto gasté por categoría» tiene que conocer tres contratos.

**Objetivo:** que haya una sola forma de pedir y de recibir el gasto por categoría, igual para la web y para el MCP, y que nada del contrato quede sin dueño.

## Hallazgos verificados

| Hallazgo | Dónde | Consecuencia |
|----------|-------|--------------|
| `by=category` responde `{ conversionStatus, data: [{ category, amount }], exchangeRates }`; acepta `month` y `year`; sin cotización devuelve `data: []` | `back/services/movements.js` (`getExpensesByCategory`), `back/API_DOCUMENTATION.md` | Una lista vacía es indistinguible de «no gasté nada» |
| `by=day` responde `{ conversionStatus, topCategory, topDay, savingsPercentage, categoryRanking, exchangeRates }`. **No es un desglose por día**: son estadísticas del mes en curso, e **ignora `month` y `year`** | `back/services/movements.js` (`getMonthlyStats`, usa `getMonth()`) | El nombre `by=day` engaña y el período no se puede elegir |
| **Nadie consume los campos de `by=day`.** `useMonthlyStats` está definido y no tiene llamadores; ningún componente lee `topCategory`, `topDay`, `savingsPercentage` ni `categoryRanking`; no hay tests de esos campos | `front/src/hooks/useMovements.js` (`useMonthlyStats`); búsqueda en `front/src` y `back/__tests__` | Es la mitad del endpoint, y está muerta del lado cliente |
| El único consumidor real es el Dashboard, que lee `by=category` y tolera un array o `{ data }` | `front/src/pages/Dashboard.tsx` (`categoryRows`), `front/src/services/movements.js` (`getExpensesByCategory`) | Cambiar la forma de `by=category` toca un solo lugar del front |
| El MCP tiene su propio desglose, con otra forma: `{ range, type, conversionStatus, items: [{ categoryName, amountArs, percentage, count }], totalsArs: { amount, count } }`; sin cotización devuelve los montos en `null` con un mensaje | `back/mcp/tools/readTools.js`, spec 007 | Es el contrato más completo de los tres y ya está especificado |
| El MCP no usa `getExpensesByCategory` ni `getMonthlyStats` del servicio HTTP | búsqueda en `back/mcp` | Cambiar el HTTP no afecta al MCP |
| Las rutas legacy `/expenses-by-category` y `/monthly-stats` siguen respondiendo, marcadas con `Deprecation` | `back/v1/routes/movements.js` | Hay que decidir cuándo se borran |

## Decisiones abiertas

**D-1 — Qué pasa con `by=day`.**
- **A (recomendada):** retirarlo. Sin consumidores, mantenerlo es costo sin valor. `/breakdown` queda con `by=category` y un valor distinto de ese responde `400` (como hoy con valores inválidos).
- **B:** rediseñarlo como una serie diaria real (`items: [{ date, amountArs, count }]`) con `month` y `year`. Tiene sentido solo si hay una pantalla que la use.
- **C:** dejarlo como está. Conserva el nombre engañoso y el período fijo.

**D-2 — Forma del desglose por categoría.**
- **A (recomendada):** adoptar la forma del MCP (`items[]` con `categoryName`, `amountArs`, `percentage`, `count`, más `totalsArs`), cambiando `range` por `period: { month, year }` porque el HTTP trabaja por mes. Una sola forma para HTTP y MCP.
- **B:** conservar `data: [{ category, amount }]` y agregarle campos. Menos cambio para el front, pero sigue habiendo dos formas.

**D-3 — Transición.**
- **A (recomendada):** durante un release, `by=category` responde la forma nueva y **también** el campo `data` viejo; el front migra; en el release siguiente se quita `data` junto con las rutas legacy.
- **B:** cambio directo en el mismo release (front y back juntos), sin campo viejo.

## Requisitos funcionales (si se aprueba lo recomendado: D-1 A, D-2 A, D-3 A)

### RF-1 — `GET /v1/movements/breakdown?by=category` `PROPUESTO`
Responde `{ conversionStatus, conversionMessage?, period: { month, year }, items: [{ categoryName, amountArs, percentage, count }], totalsArs: { amount, count }, exchangeRates }`. `percentage` es la parte de cada categoría sobre el total del período. Los ítems van ordenados por `amountArs` descendente. Mientras dure la transición, incluye también `data: [{ category, amount }]` con el contenido de hoy.

### RF-2 — Sin cotización no se inventa un vacío `PROPUESTO`
Si las APIs de cotización fallan: `conversionStatus: 'unavailable'`, `conversionMessage`, y cada `items[].amountArs`, `percentage` y `totalsArs.amount` en `null`, con `count` real. Nunca una lista vacía que parezca «sin gastos» (mismo criterio que `summary` y que el MCP).

### RF-3 — Período validado `PROPUESTO`
`month` (1 a 12) y `year` (2000 a 2100) se piden juntos; sin ellos es el mes en curso; uno solo o fuera de rango responde `400 { error }`. Reutiliza `resolvePeriod` de `back/utils/getMonth.js`, el mismo criterio de `GET /movements/summary`.

### RF-4 — `by=day` se retira `PROPUESTO`
Un `by` distinto de `category` responde `400 { error: 'El desglose tiene que ser category.' }`. Se borran `getMonthlyStats` del servicio y del controlador, `getMonthlyStats` y `useMonthlyStats` del front, y la ruta legacy `/monthly-stats`.

### RF-5 — El Dashboard usa la forma nueva `PROPUESTO`
`front/src/services/movements.js` (`getExpensesByCategory`) y `Dashboard.tsx` leen `items[].categoryName` y `amountArs`. Si `amountArs` es `null`, muestra «cotización no disponible» y no un gráfico vacío.

### RF-6 — Documentación `PROPUESTO`
`back/API_DOCUMENTATION.md` describe la forma nueva, el campo `data` como transitorio y la tabla de rutas legacy con su reemplazo.

## Fuera de alcance

- Cambiar la forma de `getCategoryBreakdown` del MCP (ya está especificada en la spec 007).
- Borrar las rutas legacy `last-income`, `last-expense`, `balance`, `movements-total-and-quantity` y `expenses-by-category`: se borran en el release posterior a la transición (D-3 A).
- Un desglose por día con pantalla propia (solo entra si se elige D-1 B).

## Criterios de aceptación

- Un pedido a `by=category` devuelve `items` y `totalsArs`, y los porcentajes de los ítems suman 100 (con tolerancia de redondeo).
- Sin cotización, los montos son `null` y `count` conserva su valor.
- `month` sin `year`, o fuera de rango, responde `400` sin consultar la base.
- `by=day` responde `400` y el front ya no lo menciona.
- El Dashboard muestra lo mismo que antes con cotización disponible, y un aviso sin ella.
- Los tests cubren cada regla (test rojo primero), incluido un test que fija el comportamiento de `by=category` actual antes de tocarlo.

## Plan de implementación sugerido

1. Test que fija la forma actual de `by=category` (garantía de no regresión).
2. Backend: forma nueva con `data` transitorio, `resolvePeriod`, y `by=day` en `400`.
3. Front: `getExpensesByCategory` y `Dashboard.tsx` a la forma nueva; borrar `getMonthlyStats` y `useMonthlyStats`.
4. Documentación y un solo commit por paso, sin coautor.
5. Release siguiente: quitar `data` y las rutas legacy.
