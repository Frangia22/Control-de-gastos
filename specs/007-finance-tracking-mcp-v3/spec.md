# Spec 007 — Finance Tracking: MCP v3 (corregir, saldar y administrar)

> **Estado:** `ACTIVA` — spec activa para ampliar las tools del MCP
> **Gobernanza:** [specs/README.md](../README.md)
> **Base:** [spec 006](../006-finance-tracking-mcp-v2/spec.md) (propose/confirm, lecturas, `status`/`reference`/`notes`) · [spec 003](../003-finance-tracking-mcp/spec.md) (tenancy) · [spec 002](../002-finance-tracking-multimoney/spec.md) (monedas, wallets)
> **No reemplaza** la spec 006. Levanta el ítem «Editar o borrar movimientos, wallets o presupuestos por MCP» que la 006 dejó fuera de alcance, solo en lo que define esta spec.

## Documentos de esta spec

| Documento | Contenido |
|-----------|-----------|
| [plan.md](./plan.md) | Hallazgos del código, módulos, migración, contratos JSON y tests |
| [tasks.md](./tasks.md) | Tareas en orden de dependencia, para implementar con Grok build |

## Contexto y objetivo

Hoy el MCP solo **crea**: ingresos, egresos, depósitos y retiros. Si el asistente se equivoca en una carga, o si un gasto cargado como pendiente se paga después, el usuario tiene que ir a la web. Además hay preguntas frecuentes que obligan a traer movimientos y sumar a mano.

**Objetivo:** que un asistente conectado pueda corregir y saldar movimientos, ver qué queda por pagar, ver el gasto por categoría en cualquier rango, y administrar presupuestos y wallets, siempre con el mismo flujo de dos pasos (proponer, confirmar) y el aislamiento por usuario de la spec 003.

**Principio rector:** toda escritura es `propose*` + `confirmWrite`, con un resumen en español que el usuario ve antes de confirmar. Se reutilizan los servicios existentes. No se agregan dependencias.

## Alcance

| Incluido | Fuera de alcance |
|----------|------------------|
| `id` en los ítems de `listMovements` y filtros `status` y `currencyCode` | Borrar o editar en lote (varios movimientos por operación) |
| `proposeMovementUpdate`, `proposeMovementDelete`, `proposeMovementStatus` | Deshacer una operación ya confirmada |
| `getCategoryBreakdown` de un rango de fechas | Borrar presupuestos o wallets por MCP |
| `proposeBudget` (crear o cambiar el monto de un presupuesto de egreso) | Renombrar o borrar wallets, o editar transacciones de wallet |
| `proposeWallet` (crear una wallet con saldos iniciales opcionales) | Editar categorías o medios de pago |
| Migración del `ENUM` de `McpPendingOperations.operationType` | Cambiar `REST` de movimientos, presupuestos o wallets |
| Documentación en `back/API_DOCUMENTATION.md` | Cambios de UI en la web |

## Historias de usuario

- **HU-1:** Como usuario, quiero decirle al asistente «ese gasto lo cargaste mal, eran 12.000» y que lo corrija después de que yo confirme.
- **HU-2:** Como usuario, quiero que el asistente borre un movimiento duplicado, mostrándome antes cuál es.
- **HU-3:** Como usuario, quiero marcar como pagado un gasto que había cargado pendiente.
- **HU-4:** Como usuario, quiero preguntar «qué tengo por pagar» y recibir la lista.
- **HU-5:** Como usuario, quiero saber en qué categorías gasté o cobré entre dos fechas, con porcentajes.
- **HU-6:** Como usuario, quiero ajustar un presupuesto o crear una wallet sin salir del chat.

## Requisitos funcionales

### RF-1 — Migración del tipo de operación pendiente `ENTREGABLE`

`McpPendingOperations.operationType` es un `ENUM('income', 'expense', 'savings_deposit', 'savings_withdrawal')`. Sin ampliarlo, el motor rechaza cualquier operación nueva.

- **Criterio EARS:** El `ENUM` debe aceptar además `movement_update`, `movement_delete`, `budget_upsert` y `wallet_create`, en la tabla y en el modelo `McpPendingOperation`.
- **Criterio EARS:** Las filas existentes no se modifican.
- **Criterio EARS:** La migración debe poder revertirse sin perder filas de los tipos originales. Si existen filas de los tipos nuevos, el `down` las elimina antes de reducir el `ENUM`.
- **Criterio EARS:** Una operación pendiente con un tipo que `persistPendingOperation` no conoce debe seguir respondiendo `INVALID_OPERATION`.

### RF-2 — Poder identificar un movimiento y filtrar pendientes `ENTREGABLE`

Para corregir o borrar, el asistente necesita el `id`. Hoy `listMovements` no lo devuelve.

- **Criterio EARS:** `listMovements` debe incluir `id` en cada ítem, sin quitar ni renombrar los campos actuales.
- **Criterio EARS:** `listMovements` acepta `status` opcional (boolean). Con `false` devuelve solo movimientos pendientes de pago; con `true`, solo pagados; sin `status`, ambos, como hoy.
- **Criterio EARS:** `listMovements` acepta `currencyCode` opcional, validado contra el catálogo permitido. Moneda inválida devuelve error en español. `totalCount` y `totalsArs` reflejan el filtro completo.
- **Criterio EARS:** La llamada sin argumentos conserva el comportamiento de la spec 006 (últimos 20, `truncated`, mensajes). Se fija con test de regresión.

### RF-3 — Corregir un movimiento `ENTREGABLE`

- **Criterio EARS:** `proposeMovementUpdate({ movementId, amount?, currencyCode?, categoryName?, wayToPayName?, date?, detail?, status?, reference?, notes? })` exige `movementId` y al menos un campo a cambiar. Sin campos devuelve error en español y no crea operación.
- **Criterio EARS:** Los nombres de categoría y medio de pago se resuelven con las mismas reglas que `proposeExpense` (ambigüedad y no encontrado devuelven el mensaje existente). El tipo de la categoría debe coincidir con el tipo del movimiento (un egreso no pasa a una categoría de ingreso).
- **Criterio EARS:** El movimiento resultante (el actual más los cambios) se valida con las mismas reglas que al crear (`validateMovementData`, monto positivo, moneda y fecha). Si es inválido, la tool devuelve el mensaje en español y no crea operación.
- **Criterio EARS:** El resumen en español (`summaryEs`) muestra cada campo cambiado como «antes → después» e identifica el movimiento por detalle, categoría, monto y fecha.
- **Criterio EARS:** No se puede cambiar el tipo (ingreso/egreso), el usuario ni el canal de origen del movimiento.
- **Criterio EARS:** `confirmWrite` persiste solo los campos cambiados del payload y devuelve `entity: 'movement'` con el `id`.
- **Criterio EARS:** Al proponer **y** al confirmar, el movimiento debe pertenecer al usuario del token. Un movimiento de otro usuario y uno inexistente producen el mismo mensaje en español («No encontramos ese movimiento.»), sin revelar cuál de los dos es.
- **Criterio EARS:** Si el movimiento fue borrado entre la propuesta y la confirmación, `confirmWrite` devuelve ese mensaje y no modifica nada.

### RF-4 — Saldar o reabrir un movimiento `ENTREGABLE`

- **Criterio EARS:** `proposeMovementStatus({ movementId, status })` propone marcar un movimiento como pagado (`true`) o pendiente (`false`). `status` es obligatorio.
- **Criterio EARS:** Aplican las mismas reglas de pertenencia y de confirmación que RF-3.
- **Criterio EARS:** El resumen dice «Marcar como pagado» o «Marcar como pendiente de pago» e identifica el movimiento.
- **Criterio EARS:** Si el movimiento ya tiene ese estado, la tool devuelve un mensaje en español y no crea operación.
- **Criterio EARS:** Persiste a través del mismo tipo de operación que RF-3 (`movement_update` con solo `status`).

### RF-5 — Borrar un movimiento `ENTREGABLE`

- **Criterio EARS:** `proposeMovementDelete({ movementId })` propone borrar **un** movimiento. No acepta listas de ids.
- **Criterio EARS:** El resumen identifica el movimiento (detalle, categoría, monto, moneda y fecha) y termina con «Esta acción no se puede deshacer.».
- **Criterio EARS:** Aplican las reglas de pertenencia de RF-3, al proponer y al confirmar. El borrado siempre filtra por `idUser`.
- **Criterio EARS:** `confirmWrite` devuelve `entity: 'movement'` con el `id` borrado. Confirmar dos veces la misma operación no borra dos veces (`already_confirmed`).
- **Criterio EARS:** Borrar un movimiento no modifica wallets ni transacciones de wallet. Los movimientos que creó un depósito o retiro de ahorro con vínculo al flujo no tienen referencia a la transacción de wallet; borrarlos deja la wallet intacta. Esto queda documentado como limitación conocida.

### RF-6 — Gasto por categoría en un rango `ENTREGABLE`

`getMonthlySummary` ya devuelve `expensesByCategory` de un mes. Esta tool agrega rango arbitrario, ingresos y porcentajes.

- **Criterio EARS:** `getCategoryBreakdown({ from?, to?, type? })` agrupa por categoría los movimientos del usuario entre `from` y `to` (ambos inclusive). Sin `from` ni `to` usa el mes calendario UTC en curso. `type` es `income` o `expense`, por defecto `expense`.
- **Criterio EARS:** Devuelve por categoría `categoryName`, `amountArs`, `percentage` (sobre el total del tipo y rango, con un decimal) y `count`, ordenado de mayor a menor, y `totalsArs` del rango. Movimientos sin categoría se agrupan como «Sin categoría».
- **Criterio EARS:** Si `from` es posterior a `to`, o una fecha no es válida, devuelve error en español y no consulta movimientos. El rango máximo es de 366 días.
- **Criterio EARS:** Si la conversión a ARS no está disponible, los montos en ARS van en `null` con el mensaje `CONVERSION_UNAVAILABLE` ya usado.
- **Criterio EARS:** Solo incluye movimientos del usuario autenticado.

### RF-7 — Presupuestos `ENTREGABLE`

`updateBudget` y `deleteBudget` de `services/budgets.js` buscan solo por `id`, sin `idUser`. El MCP no puede reutilizarlos tal cual sin abrir un agujero de tenancy.

- **Criterio EARS:** `proposeBudget({ categoryName, amount })` propone crear el presupuesto de esa categoría de egreso, o cambiar su monto si ya existe uno del usuario para esa categoría. `amount` es un número mayor a cero, en ARS.
- **Criterio EARS:** La categoría debe ser de tipo egreso. Una categoría de ingreso o inexistente devuelve el mensaje en español y no crea operación.
- **Criterio EARS:** El resumen indica si crea o actualiza, y en una actualización muestra «antes → después».
- **Criterio EARS:** La persistencia usa una función nueva de `services/budgets.js` que siempre filtra por `idUser`. Las funciones REST existentes no cambian de firma ni de comportamiento.
- **Criterio EARS:** Si el usuario ya tiene un presupuesto para esa categoría, `confirmWrite` lo actualiza y no crea otro. Si hay duplicados históricos, actualiza el de menor `id` y no toca los demás.
- No se agrega índice único: pueden existir duplicados anteriores y habría que limpiarlos antes. Queda como limitación conocida ante dos confirmaciones simultáneas.
- **Criterio EARS:** `confirmWrite` devuelve `entity: 'budget'` con el `id`.

### RF-8 — Crear una wallet `ENTREGABLE`

- **Criterio EARS:** `proposeWallet({ name, initialBalances? })` propone crear una wallet del usuario. `initialBalances` es una lista opcional de `{ currencyCode, amount }` con monto mayor a cero y moneda del catálogo.
- **Criterio EARS:** El nombre se valida con las reglas de `savings.createWallet` (largo y unicidad por usuario). Un nombre repetido devuelve un error en español y no crea operación.
- **Criterio EARS:** El resumen incluye el nombre y los saldos iniciales.
- **Criterio EARS:** `confirmWrite` reutiliza `savings.createWallet` y devuelve `entity: 'wallet'` con el `id`. Si el nombre se ocupó entre la propuesta y la confirmación, devuelve el error en español y la operación no se marca como confirmada.

### RF-9 — Catálogo, mensajes y documentación `ENTREGABLE`

- **Criterio EARS:** Cada tool nueva se registra en `back/mcp/server.js` con descripción en español, `inputSchema` zod y entrada en `MCP_CATALOG_TOOL_NAMES`. El catálogo pasa de 14 a 20 tools.
- **Criterio EARS:** Los mensajes nuevos viven en `back/helpers/mcpMessages.js`, en español.
- **Criterio EARS:** `back/API_DOCUMENTATION.md` describe parámetros, respuestas y errores de cada tool nueva y del nuevo `id`, `status` y `currencyCode` de `listMovements`.
- **Criterio EARS:** Las tools de escritura nuevas dejan claro en su descripción que requieren `confirmWrite`.

### RNF-1 — Tenancy, seguridad, idioma y pruebas

- Toda tool filtra por el usuario del token MCP. Cada tool nueva suma un caso en el test de tenancy, y cada escritura prueba que un id de otro usuario no se modifica ni se borra.
- Identificadores en inglés. Mensajes al usuario en español.
- Sin dependencias nuevas. Una sola migración nueva (RF-1).
- Test primero en la lógica de negocio: un test rojo por regla, después la implementación.
- Una propuesta nueva cancela la pendiente anterior del usuario (comportamiento actual de `createProposal`); no cambia.

## Criterios de finalización

1. Proponer y confirmar la corrección de un movimiento cambia solo los campos indicados y deja el resto igual.
2. Proponer y confirmar el borrado elimina ese movimiento y ningún otro. Un id de otro usuario no se borra ni se distingue de uno inexistente.
3. Marcar un gasto pendiente como pagado se refleja en `listMovements({ status })`.
4. `listMovements({ status: false })` devuelve los pendientes y trae `id`.
5. `getCategoryBreakdown` de un rango entrega porcentajes que suman 100 (±0,1 por redondeo).
6. `proposeBudget` sobre una categoría que ya tiene presupuesto lo actualiza y no crea un segundo.
7. `proposeWallet` crea la wallet con sus saldos iniciales o devuelve el error de nombre repetido.
8. Las suites de back del MCP pasan, incluida la regresión de `listMovements` sin argumentos.

## Decisiones resueltas

| Decisión | Elección | Motivo |
|----------|----------|--------|
| Nombre de las tools de escritura | `propose*` aunque el verbo sea editar o borrar | Mantiene el vocabulario propose → `confirmWrite` de las specs 003 y 006 |
| Saldar un gasto | `proposeMovementStatus` aparte de `proposeMovementUpdate` | Es el caso más frecuente y un modelo lo elige mejor con un nombre propio; persiste por el mismo tipo de operación |
| Borrado | Un movimiento por operación | Un borrado en lote errado es irrecuperable; el costo de confirmar uno por uno es bajo |
| Movimiento ajeno o inexistente | Mismo mensaje | No revela qué ids existen en otras cuentas |
| Presupuestos desde MCP | Función nueva con `idUser`, no reutilizar `updateBudget` | Las funciones REST filtran solo por `id`; cambiarlas toca un contrato que otros consumen |
| `getCategoryBreakdown` frente a `getMonthlySummary` | Se mantiene `expensesByCategory` del resumen mensual | Quitarlo rompería un contrato de la spec 006; la tool nueva cubre rango, ingresos y porcentaje |
| Borrar presupuestos y wallets | Fuera de alcance | Riesgo desproporcionado frente al uso; se puede abrir una spec propia |
