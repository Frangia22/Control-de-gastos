# Tareas — Spec 007: MCP v3

> Spec: [spec.md](./spec.md) · Plan: [plan.md](./plan.md)
> Implementar en este orden. Test rojo antes del código de cada tarea. Un commit por tarea, conventional commit, sin coautor.
> Antes de empezar: leer `docs/constitution.md` y `specs/006-finance-tracking-mcp-v2/spec.md` (RF-10). No modificar archivos de `specs/`.
> Correr los tests desde `back/` con `./node_modules/.bin/vitest run <archivo>`.

## Bloque A — Corregir y saldar

- [ ] **T-01** Migración del `ENUM` de `McpPendingOperations.operationType` y actualización del modelo. Un `case` de rechazo explícito para tipos aún no soportados
  - **RF:** RF-1
  - **Commit propio.** Riesgo alto: probar `up` y `down` en una base descartable y reportar el resultado.
  - **Hecho cuando:** el modelo lista los 8 tipos, `up` y `down` funcionan sin perder filas de los tipos originales, y `persistPendingOperation` sigue lanzando `INVALID_OPERATION` ante un tipo desconocido.
- [ ] **T-02** `listMovements`: `id` en los ítems, filtros `status` y `currencyCode`, schema y descripción en `server.js`
  - **RF:** RF-2, RF-9
  - **Hecho cuando:** los ítems traen `id`, `status: false` devuelve solo pendientes, y la llamada sin argumentos conserva su forma anterior más los campos nuevos.
- [ ] **T-03** `findOwnMovement` y `proposeMovementUpdate` con su `case` `movement_update` en el executor
  - **RF:** RF-3
  - **Hecho cuando:** corregir un campo persiste solo ese campo, un movimiento ajeno o inexistente da el mismo mensaje, y un movimiento borrado entre propuesta y confirmación no modifica nada.
- [ ] **T-04** `proposeMovementStatus` (misma operación `movement_update`)
  - **RF:** RF-4
  - **Hecho cuando:** marcar pagado y pendiente persiste solo `status`, y repetir el mismo estado devuelve `NO_CHANGE` sin crear pendiente.
- [ ] **T-05** `proposeMovementDelete` con su `case` `movement_delete`
  - **RF:** RF-5
  - **Commit propio.** Riesgo alto: borrado de datos existentes.
  - **Hecho cuando:** borra solo el id indicado, un id ajeno no se borra, un id con coma lo rechaza el schema, y confirmar dos veces no borra dos veces.

## Bloque B — Lectura nueva

- [ ] **T-06** `getCategoryBreakdown` en `mcpReads`, `readTools` y `server.js`
  - **RF:** RF-6, RF-9
  - **Hecho cuando:** el rango de un mes coincide con `getMonthlySummary` de ese mes, los porcentajes suman 100 ±0,1, y los rangos inválidos no consultan `Movement`.

## Bloque C — Administración

- [ ] **T-07** `upsertBudgetForUser` en `services/budgets.js`, `proposeBudget` y `case` `budget_upsert`
  - **RF:** RF-7
  - **Hecho cuando:** crea o actualiza sin duplicar, rechaza categorías de ingreso, nunca toca un presupuesto de otro usuario, y `updateBudget`/`deleteBudget` REST quedan idénticos.
- [ ] **T-08** `proposeWallet` y `case` `wallet_create`
  - **RF:** RF-8
  - **Hecho cuando:** crea la wallet con y sin saldos iniciales, y un nombre repetido da error en español sin dejar la operación `confirmed`.

## Bloque D — Cierre

- [ ] **T-09** Mensajes nuevos en `mcpMessages.js`, catálogo de 20 tools en `server.js` y casos de tenancy por tool
  - **RF:** RF-9, RNF-1
  - **Hecho cuando:** `MCP_CATALOG_TOOL_NAMES` tiene 20 entradas que coinciden con las registradas, y `mcpTenancy.test.js` cubre cada tool nueva con un usuario ajeno.
- [ ] **T-10** `back/API_DOCUMENTATION.md`: tools nuevas, `id`/`status`/`currencyCode` de `listMovements`, errores y la limitación de movimientos vinculados a ahorro
  - **RF:** RF-9
  - **Hecho cuando:** cada tool de esta spec está descrita con parámetros, respuesta y errores.
- [ ] **T-11** Suite completa del back y verificación diferencial contra el commit base
  - **Hecho cuando:** `./node_modules/.bin/vitest run` termina en 0, y la comparación de `listMovements`, `getMonthlySummary` y `proposeExpense` contra el commit base solo difiere en los campos nuevos.

## Verificación manual después del deploy

1. Cargar un gasto pendiente, pedirle al asistente «marcalo como pagado» y confirmar: `listMovements({ status: true })` lo incluye.
2. Pedir una corrección de monto: el resumen muestra «antes → después» y, al confirmar, solo cambia el monto.
3. Pedir el borrado de un movimiento duplicado: el resumen lo identifica y avisa que no se puede deshacer.
4. Pedir «en qué gasté entre el 1 y el 30 de noviembre»: porcentajes por categoría.
5. Crear una wallet y un presupuesto desde el chat.
