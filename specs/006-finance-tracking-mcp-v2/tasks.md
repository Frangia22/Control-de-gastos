# Tareas — Spec 006: MCP v2

> Spec: [spec.md](./spec.md) · Plan: [plan.md](./plan.md)
> Implementar en este orden. Test rojo antes del código de cada tarea. Un commit por tarea, conventional commit, sin coautor.

## Bloque A — Confirmación

- [ ] **T-01** Helper `parseStoredJson` y getters en `McpPendingOperation` (`payload`, `resultRef`) y `McpOAuthAuthorization` (`scopes`)
  - **RF:** RF-1
  - **Hecho cuando:** el test con payload string confirma pasando un objeto, y el test con objeto no lo modifica.
- [ ] **T-02** Validar en `buildMovementProposal`. Detalle ausente: nombre de la categoría. Error de `createMovement` en español y operación sigue `pending`
  - **RF:** RF-2
  - **Hecho cuando:** proponer sin detalle crea la propuesta; confirmar un payload inválido no deja la fila en `confirmed`.

## Bloque B — Lecturas

- [ ] **T-03** `getUtcMonthRange` y `getMonthlySummary({ month, year })`
  - **RF:** RF-3
  - **Hecho cuando:** noviembre agrega ese mes, la llamada sin argumentos sigue igual, y un mes futuro no consulta movimientos.
- [ ] **T-04** Filtros, `totalCount` y `totalsArs` en `listMovements`
  - **RF:** RF-4
  - **Hecho cuando:** el caso sin filtros devuelve 20 y `truncated` como antes, y un filtro no ve datos de otro usuario.
- [ ] **T-05** `listCategories`, `listWaysToPay`, `listWallets` en `mcpReads` y en `server.js`
  - **RF:** RF-5, RF-9
  - **Hecho cuando:** las tres tools están en `MCP_CATALOG_TOOL_NAMES` y el test de tenancy cubre las wallets.
- [ ] **T-06** `getYearSummary`, `getBudgetStatus` (mes UTC) y `listWalletTransactions`
  - **RF:** RF-6, RF-9
  - **Hecho cuando:** el año vacío trae 12 meses y el presupuesto no usa el mes local de `moment`.

## Bloque B2 — Estado del movimiento

- [x] **T-14** `proposeIncome` y `proposeExpense` aceptan `status`, `reference` y `notes`. Validación, resumen «pendiente» y payload. `confirmWrite` los persiste, con `status ?? true` para payloads viejos
  - **RF:** RF-10, RF-9
  - **Hecho cuando:** proponer con `status: false` y confirmar guarda el movimiento pendiente. Sin `status` queda pagado. Un valor inválido no crea operación pendiente.
- [x] **T-15** `listMovements` devuelve `status`, `reference` y `notes` por ítem
  - **RF:** RF-10
  - **Hecho cuando:** el ítem trae los tres campos y las claves anteriores siguen iguales.

## Bloque C — Conexión

- [ ] **T-07** Select de `AiConnections` con color de texto del tema, valor inicial tomado de `setup.clients`, y estado vacío si no hay clientes
  - **RF:** RF-7
  - **Hecho cuando:** el test ve los labels y la clase `text-ft-text`. En oscuro el nombre también se lee (clase `dark:text-ft-text-dark`).
- [ ] **T-08** Pestaña de token por defecto. Quitar el authorize falso (`localhost:8787`, PKCE de relleno, `source=web`)
  - **RF:** RF-8
  - **Hecho cuando:** ningún código del front arma esa URL, y «conectado» no se crea desde el botón de la web.
- [ ] **T-09** Migración de `McpOAuthAuthorizationCodes` y `redirectUris`. Código persistido, un solo uso, allowlist con excepción de puerto loopback
  - **RF:** RF-8
  - **Hecho cuando:** el canje funciona después de descartar el `Map`, y un host no registrado recibe error en español.
- [ ] **T-10** `POST /mcp/oauth/register` y `grant_type=refresh_token` con rotación
  - **RF:** RF-8, RF-9
  - **Hecho cuando:** un cliente registrado completa authorize y token, y el refresh viejo no se puede reutilizar.
- [ ] **T-11** Consentimiento sin JWT en la query. El front reanuda `authorize` con el header `Authorization`
  - **RF:** RF-8
  - **Hecho cuando:** los links de Autorizar y Denegar no contienen `access_token`.

## Bloque D — Cierre

- [ ] **T-12** `back/API_DOCUMENTATION.md` y el texto de «Probar conexión»
  - **RF:** RF-9
  - **Hecho cuando:** cada tool de esta spec (incluidos `status`, `reference` y `notes` de RF-10) y los dos endpoints OAuth nuevos están descritos con sus errores.
- [ ] **T-13** Suites MCP del back y `AiConnections.test.tsx` en verde
  - **Hecho cuando:** los comandos del plan terminan en 0 y no queda un test de `OUT_OF_SCOPE` para un mes pasado.
