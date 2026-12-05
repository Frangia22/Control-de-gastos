# Plan — Spec 007: MCP v3

> Spec: [spec.md](./spec.md) · Tareas: [tasks.md](./tasks.md)

## Hallazgos del código (verificados)

| Hallazgo | Dónde | Consecuencia |
|----------|-------|--------------|
| `listMovements` no devuelve `id` | `back/services/mcpReads.js` (map de `items`) | Sin `id` no hay forma de apuntar a un movimiento. Es la primera tarea |
| `operationType` es un `ENUM` de 4 valores en tabla y modelo | `back/migrations/20260829000006-create-mcp-pending-operations.js`, `back/models/mcpPendingOperation.js:20` | Hace falta una migración antes de cualquier operación nueva (RF-1) |
| `persistPendingOperation` es un `switch` con `default` que lanza `INVALID_OPERATION` | `back/services/mcpWriteExecutor.js` | Cada tipo nuevo es un `case` nuevo |
| `updatedMovement(id, body, userId)` hace `Movement.update(body)` con el cuerpo crudo | `back/services/movements.js:273` | El MCP debe pasar solo campos permitidos, nunca el input del modelo |
| `deleteMovement(idsParam, userId)` recibe un string y hace `split(',')` | `back/services/movements.js:294` | Hay que pasar un entero validado convertido a string. Un `movementId` tipo «1,2» borraría en lote |
| `updateBudget(id, data)` y `deleteBudget(id)` filtran solo por `id` | `back/services/budgets.js:29-52` | No reutilizar desde MCP: función nueva con `idUser` (RF-7) |
| `budgets.createBudget(data)` crea sin comprobar duplicado | `back/services/budgets.js:7` | La unicidad usuario+categoría se resuelve en la función nueva |
| `savings.createWallet(req, { name, initialBalances })` ya valida nombre, unicidad y saldos | `back/services/savings.js:146` | Se reutiliza tal cual |
| `expensesByCategory(movements, rates)` y `totalsFromMovements` ya convierten a ARS | `back/services/mcpReads.js:42,60` | `getCategoryBreakdown` los reutiliza o los generaliza, sin duplicar conversión |
| Movimientos creados por ahorro con vínculo no guardan referencia a la transacción de wallet | `back/services/savings.js:102` (`createLinkedMovement`) | Borrarlos o editarlos no afecta la wallet. Limitación conocida, se documenta (RF-5) |
| `createProposal` cancela la pendiente anterior del usuario | `back/services/mcpPendingOperations.js` | No cambia. Una sola operación pendiente por usuario |

## Módulos

| Pieza | Cambio |
|-------|--------|
| `back/migrations/<fecha>-extend-mcp-pending-operation-types.js` | Nueva. Amplía el `ENUM` (RF-1) |
| `back/models/mcpPendingOperation.js` | `ENUM` con los 4 tipos nuevos |
| `back/services/mcpReads.js` | `id`, `status` y `currencyCode` en `listMovements`. Nueva `getCategoryBreakdown` |
| `back/services/mcpMovementLookup.js` | Nuevo. `findOwnMovement(idUser, movementId)`: devuelve el movimiento con `Category` o `null`. Único punto de verificación de pertenencia, usado al proponer y al confirmar |
| `back/mcp/tools/proposeMovementUpdate.js` | Nuevo. `proposeMovementUpdate` y `proposeMovementStatus` |
| `back/mcp/tools/proposeMovementDelete.js` | Nuevo |
| `back/mcp/tools/proposeBudget.js` | Nuevo |
| `back/mcp/tools/proposeWallet.js` | Nuevo |
| `back/mcp/tools/readTools.js` | Exporta `getCategoryBreakdown` |
| `back/services/budgets.js` | Función nueva `upsertBudgetForUser(idUser, idCategory, amount)`. Las existentes no se tocan |
| `back/services/mcpWriteExecutor.js` | `case` para `movement_update`, `movement_delete`, `budget_upsert`, `wallet_create` |
| `back/helpers/mcpMessages.js` | Mensajes nuevos (ver Contratos) |
| `back/mcp/server.js` | 6 tools nuevas, schemas zod, catálogo de 14 a 20, filtros nuevos de `listMovements` |
| `back/API_DOCUMENTATION.md` | Contratos nuevos |

Sin cambios de front.

## Migración (RF-1)

Una sola, `McpPendingOperations.operationType`:

```js
// up
await queryInterface.changeColumn('McpPendingOperations', 'operationType', {
  type: Sequelize.ENUM(
    'income', 'expense', 'savings_deposit', 'savings_withdrawal',
    'movement_update', 'movement_delete', 'budget_upsert', 'wallet_create'
  ),
  allowNull: false
})
// down: borrar filas con los tipos nuevos y volver al ENUM de 4 valores
```

- Mirar `20261204000001-mcp-oauth-codes-and-redirects.js` y `20260829000006-...` para el estilo y para cómo se manejan los `ENUM` en MariaDB (producción) y MySQL (local). `changeColumn` con `ENUM` en MySQL/MariaDB reescribe la definición de la columna y conserva las filas.
- Probar `up` y `down` sobre una base descartable (scratch), no sobre la de desarrollo. Reportar el resultado.
- Esta tarea es riesgo alto (esquema en producción): va en su propio commit.

## Contratos

Todas las escrituras devuelven la forma de `createProposal`:

```json
{
  "pendingOperationId": "uuid",
  "summary": "…",
  "expiresAt": "2026-12-05T00:15:00.000Z",
  "message": "Revisá el resumen. Para guardar, confirmá con confirmWrite usando el pendingOperationId."
}
```

### `listMovements` (RF-2)

Entrada: suma `status` (boolean) y `currencyCode` (string, opcional). Cada ítem agrega `id` al principio:

```json
{ "id": 42, "type": "expense", "amount": 15000, "currencyCode": "ARS", "categoryName": "Servicios", "date": "2026-12-03T00:00:00.000Z", "detail": "Luz", "status": false, "reference": null, "notes": null }
```

### `proposeMovementUpdate` (RF-3)

```json
{ "movementId": 42, "amount": 12000, "categoryName": "Servicios", "detail": "Luz diciembre" }
```

Payload de la operación pendiente (`operationType: 'movement_update'`):

```json
{
  "idUser": 7,
  "movementId": 42,
  "changes": { "amount": 12000, "idCategory": 5, "detail": "Luz diciembre" }
}
```

`changes` contiene solo los campos que cambiaron, con ids ya resueltos (`idCategory`, `idWayToPay`) y la fecha en ISO. El campo `before` no se persiste en el payload: el resumen se arma al proponer.

`summaryEs`: `Corregir el egreso «Luz» (Servicios, $15.000 ARS, 03/12/2026): monto $15.000 → $12.000; detalle «Luz» → «Luz diciembre».`

Errores (misma forma `{ error, message }` que las tools existentes):

| Caso | `error` | Mensaje |
|------|---------|---------|
| Movimiento ajeno o inexistente | `MOVEMENT_NOT_FOUND` | «No encontramos ese movimiento.» |
| Sin campos a cambiar | `INVALID_MOVEMENT` | «Indicá al menos un dato para corregir.» |
| Categoría de otro tipo | `INVALID_MOVEMENT` | «La categoría no corresponde al tipo del movimiento.» |
| Datos inválidos | `INVALID_MOVEMENT` | El primer mensaje de `validateMovementData` |

### `proposeMovementStatus` (RF-4)

```json
{ "movementId": 42, "status": true }
```

Genera `operationType: 'movement_update'` con `changes: { status: true }`. Resumen: `Marcar como pagado el egreso «Luz» (Servicios, $15.000 ARS, 03/12/2026).`. Si ya tenía ese estado: `{ "error": "NO_CHANGE", "message": "Ese movimiento ya está marcado como pagado." }` (o «pendiente de pago»).

### `proposeMovementDelete` (RF-5)

```json
{ "movementId": 42 }
```

`movementId` es `z.number().int().positive()`. Payload: `{ "idUser": 7, "movementId": 42 }` con `operationType: 'movement_delete'`. Resumen: `Borrar el egreso «Luz» (Servicios, $15.000 ARS, 03/12/2026). Esta acción no se puede deshacer.`

Confirmación: `{ "status": "confirmed", "message": "Movimiento borrado correctamente.", "entity": "movement", "id": 42 }`.

### `getCategoryBreakdown` (RF-6)

Entrada: `{ "from": "2026-11-01", "to": "2026-11-30", "type": "expense" }`.

```json
{
  "range": { "from": "2026-11-01T00:00:00.000Z", "to": "2026-11-30T23:59:59.999Z", "timezone": "UTC" },
  "type": "expense",
  "conversionStatus": "ok",
  "items": [
    { "categoryName": "Comida", "amountArs": 80000, "percentage": 53.3, "count": 12 },
    { "categoryName": "Sin categoría", "amountArs": 0, "percentage": 0, "count": 0 }
  ],
  "totalsArs": { "amount": 150000, "count": 25 }
}
```

- `from` y `to` se parsean como UTC. Si `to` viene como fecha sin hora (`YYYY-MM-DD`), se extiende hasta `23:59:59.999` UTC de ese día; si trae hora, se usa tal cual.
- Sin `from` y `to`: mes UTC en curso (`getCurrentUtcMonthRange`).
- Con solo uno de los dos: `from` sin `to` llega hasta el fin del mes UTC en curso; `to` sin `from` empieza el primer día de ese mes.
- Error de rango: `{ "error": "INVALID_PERIOD", "message": "El rango de fechas no es válido." }` o `«El rango no puede pasar de 366 días.»`.
- Conversión caída: `amountArs` y `totalsArs.amount` en `null`, más el mensaje `CONVERSION_UNAVAILABLE`, como en RF-6 de la spec 006.
- `percentage` con un decimal, sobre el total en ARS del tipo y el rango. Si el total es 0, todos los porcentajes son 0.

### `proposeBudget` (RF-7)

```json
{ "categoryName": "Comida", "amount": 200000 }
```

Payload `operationType: 'budget_upsert'`: `{ "idUser": 7, "idCategory": 3, "categoryName": "Comida", "amount": 200000, "existingBudgetId": 9 }` (`existingBudgetId` es `null` si no hay presupuesto). Resumen: `Crear presupuesto de $200.000 ARS para Comida.` o `Cambiar el presupuesto de Comida: $150.000 → $200.000 ARS.`

Confirmación: `entity: 'budget'`. `upsertBudgetForUser` vuelve a leer el presupuesto del usuario para esa categoría al confirmar (no confía en `existingBudgetId`). Si ya hay uno, lo actualiza; si hay varios duplicados históricos, actualiza el de menor `id` y no toca los demás. Todo dentro de una transacción.

### `proposeWallet` (RF-8)

```json
{ "name": "Viaje", "initialBalances": [{ "currencyCode": "USD", "amount": 500 }] }
```

Payload `operationType: 'wallet_create'`: `{ "idUser": 7, "name": "Viaje", "initialBalances": [{ "currencyCode": "USD", "amount": 500 }] }`. Resumen: `Crear la wallet «Viaje» con saldo inicial de $500 USD.` Sin saldos: `Crear la wallet «Viaje» sin saldo inicial.`

Al proponer se valida el nombre con la misma regla de `savings.createWallet` sin crear la wallet (si no hay una función de solo validación, extraer `validateWalletName` y `ensureUniqueWalletName` ya existentes en `helpers/walletNaming`). Confirmación: `entity: 'wallet'`.

### Mensajes nuevos (`mcpMessages.js`)

| Código | Texto |
|--------|-------|
| `MOVEMENT_NOT_FOUND` | No encontramos ese movimiento. |
| `NO_CHANGES` | Indicá al menos un dato para corregir. |
| `MOVEMENT_UPDATED` | Movimiento actualizado correctamente. |
| `MOVEMENT_DELETED` | Movimiento borrado correctamente. |
| `BUDGET_SAVED` | Presupuesto guardado correctamente. |
| `WALLET_CREATED` | Wallet creada correctamente. |

## Orden de implementación y commits

Cada tarea de `tasks.md` es un commit (conventional commit, sin coautor). La migración va sola. Los tres bloques son independientes después de T-02, pero se implementan en orden A, B, C.

## Tests

Correr desde `back/` con `./node_modules/.bin/vitest run <archivo>`. El resto de las suites MCP ya mockean modelos; seguir el patrón de `mcpTools.test.js`, `mcpWriteExecutor.test.js` y `mcpTenancy.test.js`.

| Regla | Prueba |
|-------|--------|
| RF-1 | El modelo lista los 8 tipos. `persistPendingOperation` con un tipo desconocido lanza `INVALID_OPERATION`. `up` y `down` de la migración sobre una base descartable |
| RF-2 | Los ítems traen `id`. `status: false` filtra pendientes. `currencyCode` inválido da error en español. Sin argumentos devuelve lo mismo que antes más `id`, `status`, `reference`, `notes` |
| RF-3 | Propuesta con un campo cambia solo ese. Sin campos no crea pendiente. Categoría de otro tipo se rechaza. Datos inválidos no crean pendiente. Movimiento de otro usuario y movimiento inexistente dan el mismo mensaje. Confirmar persiste solo `changes`. Confirmar con el movimiento ya borrado da el mensaje y no modifica nada. El tipo y `idUser` no se pueden cambiar aunque lleguen en el payload |
| RF-4 | `status: true` y `false` generan `movement_update` con solo `status`. Mismo estado devuelve `NO_CHANGE` sin crear pendiente |
| RF-5 | Borra solo el id indicado. Un id de otro usuario no se borra y da `MOVEMENT_NOT_FOUND`. `movementId` no entero o con coma es rechazado por el schema. Confirmar dos veces devuelve `already_confirmed` y no vuelve a borrar. Wallet y transacciones de wallet quedan intactas |
| RF-6 | Rango de un mes suma lo mismo que `getMonthlySummary` de ese mes (consistencia). `to` solo con fecha incluye todo ese día. `from` > `to`, fecha inválida y más de 366 días no consultan `Movement`. Porcentajes suman 100 ±0,1. Otro usuario no aparece. Conversión caída devuelve `null` |
| RF-7 | Crea cuando no existe, actualiza cuando existe, sin crear un segundo. Categoría de ingreso se rechaza. `amount` ≤ 0 se rechaza. `upsertBudgetForUser` nunca modifica un presupuesto de otro usuario aunque se le pase su id. `updateBudget` y `deleteBudget` REST no cambian |
| RF-8 | Crea con y sin saldos. Nombre repetido da error en español y no crea pendiente. Si el nombre se ocupa entre propuesta y confirmación, la operación no queda `confirmed` |
| RF-9 | `mcpServer.test.js`: el catálogo tiene 20 tools y coincide con `MCP_CATALOG_TOOL_NAMES`. Las tools de escritura mencionan `confirmWrite` en su descripción |
| RNF-1 | `mcpTenancy.test.js`: un caso por tool nueva con un usuario ajeno |

### Verificación diferencial

Antes de cerrar T-02 y T-08, comparar contra el commit base (copia en un directorio temporal, sin commitear): `listMovements` sin argumentos, `getMonthlySummary` y `proposeExpense` deben devolver lo mismo salvo los campos nuevos de RF-2.

## Riesgos

| Riesgo | Mitigación |
|--------|-----------|
| Migración de `ENUM` en producción (MariaDB) | Probar `up`/`down` sobre una base descartable. Commit propio. Revisión independiente |
| Borrado irreversible | Un id por operación, resumen con «no se puede deshacer», `idUser` en el `where`, entero validado |
| Fuga entre usuarios por mensajes distintos | Un único mensaje para ajeno e inexistente, y una sola función de pertenencia (`findOwnMovement`) |
| `Movement.update` con cuerpo crudo | El payload guarda `changes` ya validado y resuelto. Whitelist explícita de campos en el executor |
| Presupuestos duplicados por concurrencia | Búsqueda y escritura en una transacción. No se agrega índice único: pueden existir duplicados históricos y habría que limpiarlos antes. Limitación documentada |
| Cambiar `listMovements` rompe a quien lo consume | Solo se agregan campos. Test de regresión de la llamada sin argumentos |
