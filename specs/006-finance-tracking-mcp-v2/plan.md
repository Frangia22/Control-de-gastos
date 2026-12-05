# Plan — Spec 006: MCP v2

> Spec: [spec.md](./spec.md) · Tareas: [tasks.md](./tasks.md)
> Sin dependencias nuevas. Identificadores en inglés. Mensajes en español.

## Causas confirmadas

### Confirmación vacía (RF-1)

`confirmWrite` sí carga la fila (`back/services/mcpPendingOperations.js`, `getPendingOperation`) y llama `persistFn(pending.payload, pending.operationType)`. El payload se pierde antes, al leer la columna.

- `back/config/config.js` usa `dialect: 'mysql'` también en producción. Producción es MariaDB.
- MariaDB almacena `JSON` como texto. `sequelize/lib/dialects/mariadb/query.js` hace `JSON.parse`. El dialecto `mysql` no lo hace, porque MySQL tiene JSON nativo.
- `pending.payload` llega como string. `movementsService.createMovement` llama `validateMovementData` y esta responde que `amount`, `detail`, `date` e `idWayToPay` están vacíos (`back/helpers/validations.js`).
- Local es MySQL, por eso los tests actuales pasan.
- El mismo hueco afecta `resultRef` (la respuesta `already_confirmed` pierde `entity` e `id`) y `McpOAuthAuthorization.scopes`.

Arreglo: getter en el modelo. Si el valor es string, `JSON.parse`. Si ya es objeto, se devuelve. Si el parse falla, el servicio responde el mensaje de payload ilegible y no llama a `createMovement`.

Archivos: `back/models/mcpPendingOperation.js`, `back/models/mcpOAuthAuthorization.js`, un helper único `back/helpers/parseStoredJson.js` usado por los dos modelos.

### Detalle que revienta al confirmar (RF-2)

`back/mcp/tools/proposeExpense.js` arma `detail` con `params.detail || null`. `validateMovementData` exige entre 3 y 120 caracteres. La propuesta debe correr esa validación sobre el payload ya normalizado. Si no hay detalle usable, el detalle pasa a ser `category.name`.

`back/services/mcpWriteExecutor.js` hoy hace `throw new Error(error)` cuando `createMovement` falla, y el cliente ve un JSON stringificado. Hay que atrapar el mensaje y devolverlo en español sin pasar la operación a `confirmed`.

### Noviembre rechazado (RF-3)

`back/services/mcpReads.js`, `getMonthlySummary`: si viene `month` o `year`, responde `OUT_OF_SCOPE`. El rango sale de `getCurrentUtcMonthRange`. Hay que extraer `getUtcMonthRange(year, month)` junto a ese helper y usarlo también en el resumen anual y en presupuestos.

### Select sin nombre (RF-7)

`front/src/pages/AiConnections.tsx` renderiza `<option>{client.label}</option>`, así que el texto está en el DOM. Pico, en `front/src/style.css`, asigna al `select` el color `--form-element-color`, que sigue `prefers-color-scheme` y `data-theme`. El tema de la app es la clase `dark` de Tailwind (`front/src/theme/ThemeProvider.tsx`). Sin `text-ft-text dark:text-ft-text-dark`, el nombre queda del color del fondo.

El estado inicial `selectedClientId = 'cursor-desktop'` no coincide con ninguna opción hasta que `GET /mcp/setup` responde, y no coincide nunca si ese id no vino en `clients`.

Referencia que sí se lee: `fieldClass` en `front/src/components/Input.tsx`.

### OAuth que no conecta (RF-8)

No hay Auth0. Clientes sembrados en `back/seeders/20260829000001-mcp-oauth-clients.js`.

El botón (`front/src/services/mcpConnections.js`, `buildOAuthAuthorizeUrl`) abre el API con:

- `redirect_uri=http://localhost:8787/callback`
- `code_challenge=web-flow-placeholder`
- `source=web`
- `access_token` igual al JWT de `localStorage`

`createWebAuthorization` (`back/services/mcpOAuth.js`) inserta una autorización y no emite token. La pantalla de éxito dice conectado. El asistente nunca recibe una credencial.

El flujo iniciado por el cliente, que es el que MCP espera, tiene estos cortes:

- `getRegisteredClient` solo acepta los cuatro id sembrados. ChatGPT, Claude y Grok mandan un `client_id` propio.
- `pendingCodes` es un `Map` del proceso. Un reinicio o una segunda instancia pierde el código.
- `token` solo acepta `authorization_code`. El refresh token se emite y no se puede usar. A la hora el access token vence.
- `redirect_uri` no se compara con nada. Hay que guardarlo en el cliente y rechazar hosts no registrados. Loopback puede cambiar de puerto.
- El JWT no debe ir en la query. `optionalWebAuth` lo lee de ahí y los links de Autorizar/Denegar copian `req.query` entero.

Camino que queda para Grok y Cursor: el token personal, que la pantalla ya documenta. Pasa a ser la pestaña inicial.

## Módulos

| Pieza | Cambio |
|-------|--------|
| `back/helpers/parseStoredJson.js` | Nuevo. Parseo defensivo |
| `back/helpers/utcMonthRange.js` | `getUtcMonthRange(year, month)` sin romper `getCurrentUtcMonthRange` |
| `back/services/mcpReads.js` | Filtros, mes arbitrario, año, catálogos, wallets, presupuestos. `status`, `reference`, `notes` en los ítems de `listMovements` (RF-10) |
| `back/services/mcpWriteExecutor.js` | Error de validación en español, operación sigue `pending`. `status: payload.status ?? true`, `reference`, `notes` (RF-10) |
| `back/mcp/tools/proposeExpense.js` y `proposeIncome.js` | Detalle y validación en la propuesta. `status`, `reference`, `notes` en `buildMovementProposal` (RF-10) |
| `back/mcp/server.js` | Schemas zod, descripciones, catálogo |
| `back/models/mcpOAuthClient.js` | `redirectUris` JSON, con el mismo parseo de RF-1 |
| `back/services/mcpOAuth.js` | Código en tabla, refresh, registro, allowlist de redirect |
| `back/controllers/mcpOAuth.js` | Sin `source=web`. Consentimiento que no copia el JWT a la URL |
| `front/src/pages/AiConnections.tsx` | Color del select, pestaña token por defecto, pestaña OAuth informativa |
| `front/src/services/mcpConnections.js` | Eliminar `buildOAuthAuthorizeUrl` o dejarlo sin usos |
| `back/API_DOCUMENTATION.md` | Contratos nuevos |

Migración nueva, una sola: tabla `McpOAuthAuthorizationCodes` (`codeHash`, `authorizationId`, `redirectUri`, `codeChallenge`, `expiresAt`, `usedAt`) y columna `redirectUris` JSON en `McpOAuthClients`. Los cuatro clientes sembrados reciben `redirectUris` vacío y, en authorize, se les acepta loopback más las URIs que manden la primera vez solo si el registro dinámico las guardó. Un cliente sembrado sin URIs no acepta un redirect arbitrario: hay que actualizar el seeder con las URIs conocidas o exigir que el cliente se registre. Decisión de implementación: un cliente sembrado acepta únicamente loopback hasta que un mantenedor cargue URIs https. El registro dinámico es el camino de los clientes nuevos.

No se migran ni se reescriben los `payload` ya guardados.

## Contratos

`getMonthlySummary` sin argumentos no cambia de forma. Con período:

```json
{
  "period": { "timezone": "UTC", "year": 2026, "month": 11, "label": "Mes 11/2026 (calendario UTC)" },
  "totalsArs": { "income": 0, "expense": 150000, "balance": -150000 },
  "expensesByCategory": [{ "categoryName": "Comida", "amountArs": 80000 }],
  "message": "Totales convertidos a ARS con cotización vigente. El período usa mes calendario UTC."
}
```

Mes futuro o `month` fuera de 1–12:

```json
{ "error": "INVALID_PERIOD", "message": "Ese mes todavía no está disponible." }
```

`proposeIncome` / `proposeExpense` con los campos de RF-10:

```json
{
  "amount": 15000,
  "categoryName": "Servicios",
  "wayToPayName": "Transferencia",
  "status": false,
  "reference": "Factura 0001-123",
  "notes": "Vence el 10"
}
```

El payload de la operación pendiente suma `status` (boolean), `reference` y `notes` (string o `null`). `status` omitido se guarda como `true`. Con `status: false`, `summaryEs` termina con «Queda pendiente de pago.». Un payload viejo sin `status` se confirma como `true` (`payload.status ?? true`).

`listMovements` agrega a cada ítem `status`, `reference` y `notes` (`null` si no hay). El resto de la forma no cambia.

`listMovements` con filtro agrega, sin quitar `items` ni `truncated`:

```json
{
  "items": [],
  "truncated": false,
  "totalCount": 0,
  "totalsArs": { "income": 0, "expense": 0 }
}
```

`getYearSummary`:

```json
{
  "year": 2026,
  "months": [{ "month": 1, "income": 0, "expense": 0, "balance": 0 }],
  "totalsArs": { "income": 0, "expense": 0, "balance": 0 }
}
```

`getBudgetStatus`:

```json
{
  "period": { "timezone": "UTC", "year": 2026, "month": 11 },
  "conversionStatus": "ok",
  "budgets": [
    {
      "categoryName": "Comida",
      "budgetArs": 200000,
      "spentArs": 80000,
      "remainingArs": 120000,
      "percentage": 40
    }
  ]
}
```

`listWalletTransactions`:

```json
{
  "items": [
    {
      "walletName": "Reserva",
      "type": "withdrawal",
      "amount": 100,
      "currencyCode": "USD",
      "date": "2026-11-02T00:00:00.000Z",
      "notes": null
    }
  ]
}
```

Tools de catálogo: `{ "items": [{ "id": 1, "name": "Comida", "type": "expense" }] }`. Wallets agregan `balances: [{ "currencyCode": "ARS", "amount": 0 }]`.

Registro OAuth, sin sesión:

```json
{
  "client_id": "uuid",
  "client_name": "Claude",
  "redirect_uris": ["http://127.0.0.1/callback"]
}
```

Token, igual que hoy, más `grant_type=refresh_token` con `refresh_token` y `client_id`. Respuesta con par de tokens nuevo. El refresh anterior queda revocado.

## Tests

Correr desde `back/` con `./node_modules/.bin/vitest run <archivo>`. En el front, el test de la página.

| Regla | Prueba |
|-------|--------|
| RF-1 | Fila con `payload` string: `confirmWrite` pasa un objeto a `persistFn`. Objeto ya parseado sigue igual. String inválido no llama a `createMovement` |
| RF-1 | `already_confirmed` con `resultRef` string devuelve `entity` e `id` |
| RF-2 | Propuesta sin detalle queda con el nombre de la categoría. Detalle de 2 caracteres que no se puede reemplazar no crea pendiente |
| RF-3 | Noviembre 2026 agrega solo ese rango. Sin argumentos, el rango sigue siendo el mes UTC actual. Mes 13 y un mes futuro no consultan `Movement` |
| RF-4 | Filtro por fecha, tipo y categoría. `limit` 100 es el techo. Otro usuario no aparece. Sin filtros, 20 ítems y `truncated` como hoy |
| RF-10 | Propuesta sin `status` guarda `true`. Con `false` el resumen dice «pendiente». `reference` y `notes` se recortan; vacío queda `null`. `status` no boolean o texto de más de 255 no crea pendiente. Confirmar persiste los tres campos. Payload viejo sin `status` persiste `true`. `listMovements` devuelve los tres campos |
| RF-5 | Categorías por tipo. Medios de pago solo activos. Wallets solo del usuario |
| RF-6 | Año sin movimientos: 12 ceros. Presupuesto al 100% cuando lo gastado iguala el monto. Wallet de otro usuario: error en español |
| RF-8 | Código en base se canjea una vez. El segundo canje falla. Refresh revocado falla. `redirect_uri` de otro host falla. Loopback con otro puerto pasa. Reiniciar el mapa en memoria ya no existe: el test lee la tabla |
| RF-7 | El test de `AiConnections` encuentra opciones «Cursor» y «ChatGPT» y la clase `text-ft-text` en el select. Sin clientes, el texto de seeder está y el select no |

Cada tool nueva suma un caso en el test de tenancy existente.

## Verificación manual después del deploy

1. Desde Grok, con el token personal: proponer y confirmar un gasto. El movimiento aparece en la app.
2. Preguntar el total gastado en noviembre.
3. Abrir Conexiones de IA en claro y en oscuro: los cuatro nombres se leen. La pestaña inicial es el token. El botón OAuth no navega a `localhost:8787`.
