# Plan técnico — Spec 003 Fase 2 (Integración MCP con asistentes de IA)

> **Estado:** `ACTIVA`
> **Spec:** [spec.md](./spec.md) · **Tareas:** [tasks.md](./tasks.md)
> **Constitución:** [docs/constitution.md](../../docs/constitution.md)
> **Fundación:** [spec 002 plan](../002-finance-tracking-multimoney/plan.md) · [spec 002](../002-finance-tracking-multimoney/spec.md)

## Objetivo del plan

Describir **cómo** implementar la Fase 2 (issue #2) sobre el monorepo existente: servidor MCP, OAuth independiente del JWT web, flujo `propose*` + `confirmWrite`, trazabilidad `sourceChannel`, pantalla Conexiones de IA y tests — cubriendo **RF-1 a RF-11** y **RNF-1 a RNF-6**.

**Alcance 2.0:** migraciones, OAuth, MCP, Conexiones básicas — **implementado**.

**Alcance 2.1 (Entrega conexión accesible):** PAT (Bearer), OAuth iniciado desde web, asistente de conexión en front, página `/ai-connections/success`, `GET /v1/mcp/setup`, login con `?next=`. Cubre **RF-2 (ampliado), RF-10 (ampliado), RF-12**.

**Fuera de alcance 2.1:** expiración automática de PAT; chat in-app; edición MCP vía tools.

---

## 1. Estructura de módulos

### 1.1 Vista general del monorepo (delta Fase 2)

```
Control-de-gastos/
├── specs/003-finance-tracking-mcp/
│   ├── spec.md
│   ├── plan.md                    # Este documento
│   └── tasks.md                   # Pendiente
├── back/
│   ├── migrations/                # ★ sourceChannel, tablas OAuth MCP, pendientes
│   ├── models/
│   │   ├── movement.js            # Extender: sourceChannel
│   │   ├── walletTransaction.js   # Extender: sourceChannel
│   │   ├── mcpOAuthClient.js      # ★ Clientes OAuth registrados (ChatGPT, etc.)
│   │   ├── mcpOAuthAuthorization.js # ★ Grants por usuario (tenant)
│   │   ├── mcpOAuthToken.js       # ★ Access/refresh tokens (hash, revocable)
│   │   └── mcpPendingOperation.js # ★ Operaciones propose* congeladas
│   ├── services/
│   │   ├── movements.js           # Extender: sourceChannel en create
│   │   ├── savings.js             # Extender: sourceChannel; register sin link MCP
│   │   ├── mcpOAuth.js            # ★ Authorization Code + PKCE, revoke
│   │   ├── mcpPendingOperations.js # ★ propose, confirm, TTL, idempotencia
│   │   ├── mcpReads.js            # ★ listMovements, getMonthlySummary, getSavingsTotal
│   │   └── mcpEntityResolver.js   # ★ Resolver categoría, forma de pago, wallet por nombre
│   ├── helpers/
│   │   ├── tenant.js              # Extender: getAuthenticatedUserId desde JWT **o** token MCP
│   │   ├── mcpAuth.js             # ★ Middleware Bearer token MCP
│   │   ├── mcpMessages.js         # ★ Catálogo mensajes ES (RF-8)
│   │   └── utcMonthRange.js       # ★ Límites mes calendario UTC (RF-7)
│   ├── mcp/
│   │   ├── server.js              # ★ Registro tools + transporte MCP
│   │   ├── tools/                 # ★ Handlers delgados por tool
│   │   │   ├── proposeIncome.js
│   │   │   ├── proposeExpense.js
│   │   │   ├── proposeSavingsDeposit.js
│   │   │   ├── proposeSavingsWithdrawal.js
│   │   │   ├── confirmWrite.js
│   │   │   ├── listMovements.js
│   │   │   ├── getMonthlySummary.js
│   │   │   └── getSavingsTotal.js
│   │   └── schemas/               # ★ JSON Schema de input/output por tool
│   ├── controllers/
│   │   ├── mcpOAuth.js            # ★ /oauth/authorize, /oauth/token, revoke
│   │   └── mcpConnections.js      # ★ REST para pantalla web (list/revoke)
│   ├── v1/routes/
│   │   ├── mcpOAuth.js            # ★ Rutas OAuth (públicas + consent)
│   │   ├── mcpConnections.js      # ★ JWT: GET/DELETE conexiones IA
│   │   └── mcp.js                 # ★ Montaje transporte MCP (Streamable HTTP)
│   └── __tests__/
│       ├── mcpPendingOperations.test.js
│       ├── mcpEntityResolver.test.js
│       ├── mcpReads.test.js
│       ├── mcpOAuth.test.js
│       ├── mcpTools.test.js
│       └── mcpTenancy.test.js
├── front/src/
│   ├── types/
│   │   └── mcpConnection.ts       # ★ McpConnection, OAuthClientLabel
│   ├── services/
│   │   └── mcpConnections.js      # ★ GET/DELETE /v1/mcp/connections
│   ├── hooks/
│   │   └── useMcpConnections.ts   # ★ Lista y revocación
│   └── pages/
│       └── AiConnections.tsx      # ★ Pantalla Conexiones de IA (RF-10)
└── back/API_DOCUMENTATION.md      # ★ OAuth, MCP, connections, sourceChannel
```

**RF cubiertos:** RF-1 (mcp/), RF-2 (mcpOAuth), RF-3–RF-9 (tools + services), RF-10 (front), RF-11 (migraciones + services)

**Constitución:** principio 3 (lógica en `services/`/`helpers/`; `mcp/tools/*` solo orquestan), principio 5 (migraciones), principio 6 (`.tsx` + types).

---

### 1.2 Backend — módulos por responsabilidad

| Módulo | Ubicación | Responsabilidad | RF |
|--------|-----------|-----------------|-----|
| **Transporte MCP** | `mcp/server.js`, `v1/routes/mcp.js` | Exponer catálogo de 8 tools; Streamable HTTP; auth middleware | RF-1, RNF-4 |
| **OAuth MCP** | `services/mcpOAuth.js`, `controllers/mcpOAuth.js` | Authorization Code + PKCE; emisión/revocación tokens; independiente de JWT web | RF-2, RNF-1 |
| **Auth context** | `helpers/mcpAuth.js`, `helpers/tenant.js` | Resolver `idUser` desde Bearer MCP; rechazar sin token | RF-1, RF-2, RF-14 (002) |
| **Pendientes** | `services/mcpPendingOperations.js` | Crear propuesta, TTL 15 min, 1 activa/usuario, confirm idempotente | RF-4, RNF-5 |
| **Resolución entidades** | `services/mcpEntityResolver.js` | Categoría, forma de pago, wallet por nombre (case-insensitive, trim); listar opciones | RF-3, RF-5 |
| **Lecturas MCP** | `services/mcpReads.js` | Últimos 20 movements; resumen mes UTC; total ahorrado sin preferencia dashboard | RF-6, RF-7, RF-9, RNF-3 |
| **Escrituras dominio** | `services/movements.js`, `services/savings.js` | Reutilizar create existente; forzar `sourceChannel`, `linkMonthlyFlow: false` en MCP | RF-3, RF-5, RF-11, RNF-3 |
| **Mensajes ES** | `helpers/mcpMessages.js` | Códigos de error → texto usuario en español | RF-8 |
| **Conexiones web** | `controllers/mcpConnections.js` | Listar/revocar autorizaciones (JWT) | RF-2, RF-10 |
| **UTC mes** | `helpers/utcMonthRange.js` | `startUtc` / `endUtc` del mes en curso | RF-7 |

**Principio constitucional 3:** ningún handler MCP calcula agregados, valida saldos ni resuelve nombres; delega a servicios.

---

### 1.3 Frontend — módulos por capa

| Módulo | Ubicación | Responsabilidad | RF |
|--------|-----------|-----------------|-----|
| **Types** | `types/mcpConnection.ts` | Contrato listado/revocación | RF-10, principio 6 |
| **API client** | `services/mcpConnections.js` | HTTP sin lógica de negocio | RF-10, principio 3 |
| **Hook** | `hooks/useMcpConnections.ts` | Carga lista, revoca, estados error/loading | RF-10 |
| **Página** | `pages/AiConnections.tsx` | Tabla conexiones activas + botón revocar + empty state | RF-10, HU-8 |
| **Navegación** | `Sidebar` / ruta protegida | Enlace “Conexiones de IA” | RF-10 |

**Nota:** el flujo OAuth de **conexión inicial** ocurre en el cliente externo (redirección al backend); la web solo **lista y revoca** (RF-10).

---

### 1.4 Documentación

| Artefacto | Contenido | RF |
|-----------|-----------|-----|
| `back/API_DOCUMENTATION.md` | OAuth endpoints, MCP URL, tools contract summary, `sourceChannel`, connections REST | RF-1, RF-2, RF-11, principio 2 |
| `spec.md` | Sin cambios de producto; referencia a este plan | — |
| `tasks.md` | Orden de implementación | RNF-6 |

---

## 2. Modelo de datos (JSON)

Modelo lógico **multi-tenant**: datos MCP y financieros **por usuario** (`idUser`); catálogos compartidos de Fase 1 sin cambio. Toda consulta MCP filtra por `idUser` del token.

### 2.1 Diagrama de ámbitos (delta Fase 2)

```
COMPARTIDO (sin idUser)                 POR USUARIO (tenant = idUser del token MCP o JWT)
───────────────────────                 ───────────────────────────────────────────────────
Currency, WalletPreset                  User
                                        Movement (+ sourceChannel)          ◄── RF-11
                                        WalletTransaction (+ sourceChannel) ◄── RF-11
                                        UserWallet, Category, WayToPay
                                        McpOAuthAuthorization  ◄── grant por usuario+cliente
                                        McpOAuthToken          ◄── tokens revocables (hash)
                                        McpPendingOperation    ◄── propuesta congelada (TTL)
```

| Ámbito | Entidades nuevas/modificadas | Regla tenancy | RF |
|--------|------------------------------|---------------|-----|
| Por usuario | `McpOAuthAuthorization`, `McpOAuthToken`, `McpPendingOperation` | `WHERE idUser = :idUser` | RF-2, RF-4 |
| Por usuario | `Movement.sourceChannel`, `WalletTransaction.sourceChannel` | Escritura solo con `idUser` del token | RF-11 |
| Compartido | `McpOAuthClient` (opcional) | Registro de client_id por app IA; sin datos financieros | RF-2 |

---

### 2.2 Esquema JSON — entidades persistidas

#### Tenant — Movement (extendido)

```json
{
  "movement": {
    "id": 2048,
    "idUser": 7,
    "date": "2026-08-29T18:30:00.000Z",
    "detail": "Cena con amigos",
    "amount": 12000,
    "currencyCode": "ARS",
    "idMovementType": 2,
    "idWayToPay": 1,
    "idCategory": 4,
    "status": true,
    "sourceChannel": "mcp"
  }
}
```

**RF:** RF-3, RF-11 — `sourceChannel`: `"web"` | `"mcp"` (default `"web"` en históricos).

#### Tenant — WalletTransaction (extendido)

```json
{
  "walletTransaction": {
    "id": 91,
    "idUser": 7,
    "idUserWallet": 3,
    "type": "deposit",
    "amount": 50,
    "currencyCode": "USD",
    "date": "2026-08-29T19:00:00.000Z",
    "linkedMovementId": null,
    "transferGroupId": null,
    "notes": null,
    "sourceChannel": "mcp"
  }
}
```

**RF:** RF-5, RF-11 — `linkedMovementId` siempre `null` vía MCP.

#### Tenant — McpOAuthAuthorization

```json
{
  "mcpOAuthAuthorization": {
    "id": 12,
    "idUser": 7,
    "clientId": "cursor-desktop",
    "clientLabel": "Cursor",
    "scopes": ["mcp:tools"],
    "status": "active",
    "createdAt": "2026-08-29T14:00:00.000Z",
    "revokedAt": null
  }
}
```

**RF:** RF-2, RF-10

#### Tenant — McpOAuthToken (almacenamiento seguro)

```json
{
  "mcpOAuthToken": {
    "id": 44,
    "idUser": 7,
    "authorizationId": 12,
    "accessTokenHash": "<sha256>",
    "refreshTokenHash": "<sha256>",
    "expiresAt": "2026-08-29T15:00:00.000Z",
    "revokedAt": null
  }
}
```

**RF:** RF-2, RNF-1 — nunca persistir token en claro; no exponer en logs ni respuestas MCP.

#### Tenant — McpPendingOperation

```json
{
  "mcpPendingOperation": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "idUser": 7,
    "operationType": "expense",
    "status": "pending",
    "payload": {
      "amount": 12000,
      "currencyCode": "ARS",
      "idCategory": 4,
      "categoryName": "Comida",
      "idWayToPay": 1,
      "wayToPayName": "Efectivo",
      "date": "2026-08-29T18:30:00.000Z",
      "detail": "Cena con amigos"
    },
    "summaryEs": "Egreso de $12.000 ARS en Comida (Efectivo). Detalle: Cena con amigos.",
    "expiresAt": "2026-08-29T19:15:00.000Z",
    "confirmedAt": null,
    "resultRef": null
  }
}
```

**RF:** RF-4 — `operationType`: `income` | `expense` | `savings_deposit` | `savings_withdrawal`. Payload incluye IDs resueltos + nombres para el resumen. `resultRef`: `{ "entity": "movement", "id": 2048 }` tras confirm.

---

### 2.3 Contratos JSON — tools MCP (request/response)

#### `proposeExpense` → respuesta exitosa

```json
{
  "pendingOperationId": "550e8400-e29b-41d4-a716-446655440000",
  "summary": "Egreso de $12.000 ARS en Comida (Efectivo). Detalle: Cena con amigos.",
  "expiresAt": "2026-08-29T19:15:00.000Z",
  "message": "Revisá el resumen. Para guardar, confirmá con confirmWrite usando el pendingOperationId."
}
```

**RF:** RF-3, RF-4, RF-8

#### `proposeExpense` → categoría ambigua

```json
{
  "error": "CATEGORY_AMBIGUOUS",
  "message": "Hay varias categorías que coinciden con «comida». Indicá el nombre exacto.",
  "options": [
    { "id": 4, "name": "Comida" },
    { "id": 9, "name": "Comida rápida" }
  ]
}
```

**RF:** RF-3, RF-8

#### `confirmWrite`

Request:

```json
{
  "pendingOperationId": "550e8400-e29b-41d4-a716-446655440000"
}
```

Response (éxito):

```json
{
  "status": "confirmed",
  "message": "Egreso registrado correctamente.",
  "entity": "movement",
  "id": 2048,
  "sourceChannel": "mcp"
}
```

Response (idempotente):

```json
{
  "status": "already_confirmed",
  "message": "La operación ya había sido registrada.",
  "entity": "movement",
  "id": 2048
}
```

**RF:** RF-4, RF-8, RF-11

#### `listMovements`

```json
{
  "items": [
    {
      "type": "expense",
      "amount": 12000,
      "currencyCode": "ARS",
      "categoryName": "Comida",
      "date": "2026-08-29T18:30:00.000Z",
      "detail": "Cena con amigos"
    }
  ],
  "truncated": true,
  "message": "Mostrando los últimos 20 movimientos. Hay registros adicionales no incluidos."
}
```

**RF:** RF-6, RF-8

#### `getMonthlySummary`

```json
{
  "period": {
    "timezone": "UTC",
    "year": 2026,
    "month": 8,
    "label": "Agosto 2026 (mes calendario UTC)"
  },
  "totalsArs": {
    "income": 850000,
    "expense": 420000,
    "balance": 430000
  },
  "expensesByCategory": [
    { "categoryName": "Comida", "amountArs": 95000 },
    { "categoryName": "Transporte", "amountArs": 62000 }
  ],
  "message": "Totales convertidos a ARS con cotización vigente. El período usa mes calendario UTC."
}
```

**RF:** RF-7, RF-8 — reutiliza `conversionContext` / agregados spec 002.

#### `getSavingsTotal`

```json
{
  "savingsTotalArs": 15500,
  "walletsCount": 2,
  "conversionStatus": "ok",
  "message": "Total ahorrado consolidado en ARS."
}
```

**RF:** RF-9, RF-8 — ignora `showSavingsTotalOnDashboard`; llama `getSavingsTotal` de `savings.js` sin filtrar por preferencia.

---

### 2.4 Migraciones previstas

| Migración | Cambio | RF |
|-----------|--------|-----|
| `add-source-channel-to-movements` | `sourceChannel` ENUM/VARCHAR, default `web` | RF-11 |
| `add-source-channel-to-wallet-transactions` | idem | RF-11 |
| `create-mcp-oauth-authorizations` | tabla grants por usuario | RF-2 |
| `create-mcp-oauth-tokens` | tokens hasheados, FK authorization | RF-2 |
| `create-mcp-pending-operations` | UUID PK, payload JSON, índices `idUser+status` | RF-4 |
| `seed-mcp-oauth-clients` (opcional) | client_id para 4 clientes QA | RF-2, RNF-4 |

---

## 3. Decisiones técnicas

### DT-1 — Servidor MCP dentro del proceso Express (mismo monorepo)

| | |
|---|---|
| **Decisión** | Montar transporte MCP (Streamable HTTP) en `back/` compartiendo `services/` y modelos Sequelize. |
| **Justificación** | Constitución fija Express+Sequelize; reutiliza tenancy, conversión y ahorros sin duplicar dominio (RNF-3). |
| **Alternativa descartada** | Microservicio MCP separado — más despliegue, riesgo de reglas divergentes y doble migración. |
| **RF** | RF-1, RNF-3 |

### DT-2 — OAuth2 Authorization Code + PKCE; tokens MCP opacos en BD

| | |
|---|---|
| **Decisión** | Flujo OAuth propio (`/v1/mcp/oauth/authorize`, `/token`); access token opaco hasheado en `McpOAuthToken`; refresh opcional con revocación inmediata. |
| **Justificación** | Spec exige OAuth y revocación (RF-2, RF-10); tokens opacos facilitan invalidar sin blacklist JWT. |
| **Alternativa descartada** | Reutilizar JWT web — viola spec (sesiones independientes). API keys — prohibidas en MVP. |
| **RF** | RF-2, RF-10, RNF-1 |

### DT-3 — Pendientes en MySQL (`McpPendingOperation`), TTL 15 min

| | |
|---|---|
| **Decisión** | Tabla relacional con `payload` JSON congelado; job ligero o chequeo en lectura para expirar; índice único parcial 1 `pending` por `idUser`. |
| **Justificación** | Sin nueva infra (Redis); auditable; alineado a principio 5. |
| **Alternativa descartada** | Redis/in-memory — nueva dependencia; pérdida en restart. Sesión en token JWT — no congela payload ni idempotencia clara. |
| **RF** | RF-4, RNF-5 |

### DT-4 — Confirmación exclusiva vía tool `confirmWrite`

| | |
|---|---|
| **Decisión** | El servidor no parsea lenguaje natural; solo `confirmWrite({ pendingOperationId })`. |
| **Justificación** | Criterio de producto QA r3; testeable y seguro. |
| **Alternativa descartada** | NLP en backend para detectar “sí” — frágil y no verificable. |
| **RF** | RF-4 |

### DT-5 — SDK oficial `@modelcontextprotocol/sdk`

| | |
|---|---|
| **Decisión** | Usar SDK MCP para registro de tools y transporte Streamable HTTP. |
| **Justificación** | RNF-4 (protocolo estándar); compatibilidad con clientes QA. |
| **Alternativa descartada** | JSON-RPC ad hoc — rompe compatibilidad con ChatGPT/Claude/Cursor. |
| **RF** | RF-1, RNF-4 |
| **Constitución** | Registrar dependencia en spec/plan (principio 1) antes de `pnpm add`. |

### DT-6 — Resolución de entidades por nombre en `mcpEntityResolver`

| | |
|---|---|
| **Decisión** | Normalizar: `trim` + lowercase para comparar; match exacto sobre nombre normalizado; si ≠1 resultado → error + `options[]`. |
| **Justificación** | RF-3, RF-5; mismo criterio que wallets. |
| **Alternativa descartada** | Fuzzy match / Levenshtein — riesgo de asignación incorrecta por IA. |
| **RF** | RF-3, RF-5 |

### DT-7 — Escrituras MCP delegan a servicios Fase 1 con flags

| | |
|---|---|
| **Decisión** | `confirmWrite` llama `movements.create` / `savings.registerTransaction` con `{ sourceChannel: 'mcp', linkMonthlyFlow: false }`. |
| **Justificación** | RNF-3; un solo lugar para validación de monto y saldo. |
| **Alternativa descartada** | INSERT directo desde capa MCP — duplicación y regresiones. |
| **RF** | RF-3, RF-5, RF-11, RNF-3 |

### DT-8 — Resumen mensual: filtro UTC + agregados existentes

| | |
|---|---|
| **Decisión** | `utcMonthRange.now()` → filtrar movements del tenant en rango; agregar con `conversionContext` spec 002. |
| **Justificación** | RF-7; no duplicar lógica de conversión. |
| **Alternativa descartada** | Mes local servidor — contradice spec (UTC). |
| **RF** | RF-7, RNF-3 |

### DT-9 — Pantalla web solo gestión (no conexión)

| | |
|---|---|
| **Decisión** | `AiConnections.tsx` lista y revoca; la **conexión** la inicia el cliente MCP vía OAuth. |
| **Justificación** | RF-10 distingue gestión de acceso vs chat in-app. |
| **Alternativa descartada** | Wizard de conexión en web — fuera de flujo OAuth del cliente externo. |
| **RF** | RF-10, RF-1 |

### DT-10 — `getSavingsTotal` MCP bypass preferencia dashboard

| | |
|---|---|
| **Decisión** | Tool llama servicio con flag `ignoreDashboardPreference: true`. |
| **Justificación** | RF-9 explícito. |
| **Alternativa descartada** | Respetar preferencia — contradice spec. |
| **RF** | RF-9 |

---

## 4. Flujos técnicos (resumen)

### 4.1 OAuth (conexión cliente externo) — RF-2

```
Cliente MCP → GET /v1/mcp/oauth/authorize?client_id&redirect_uri&code_challenge&state
           → Usuario login web (sesión JWT existente para pantalla consent)
           → Pantalla consent (español)
           → redirect con authorization_code
           → POST /v1/mcp/oauth/token (code + verifier)
           → access_token (opaco)
           → Cliente usa Bearer en /v1/mcp (transporte MCP)
```

### 4.2 Escritura — RF-3, RF-4, RF-5, RF-11

```
Bearer MCP → proposeExpense(params)
           → mcpEntityResolver + validations
           → invalidate pending anterior (mismo idUser)
           → insert McpPendingOperation (TTL +15m)
           → return summary + pendingOperationId

Usuario/asistente → confirmWrite({ pendingOperationId })
           → revalidar token, expiry, saldo si retiro
           → movements.create / savings.registerTransaction (sourceChannel: mcp)
           → mark confirmed + resultRef (idempotencia)
```

### 4.3 Revocación — RF-2, RF-10

```
Web JWT → DELETE /v1/mcp/connections/:authorizationId
       → revoke tokens + authorization
       → delete/invalidate pending del usuario para esa auth
```

---

## 5. Estrategia de tests

### 5.1 Principios (constitución 4 + RNF-6)

- Tests en **lógica de negocio** (`services/`, `helpers/`); handlers MCP mockean transporte.
- Sin merge si fallan tests del comportamiento MCP tocado.
- QA manual en 4 clientes **no** reemplaza tests unitarios/integración del servidor.

### 5.2 Backend — unitarios (`back/__tests__/`)

| Suite | Casos | RF |
|-------|-------|-----|
| `mcpEntityResolver.test.js` | Categoría/wallet única, ambigua, inexistente; case-insensitive | RF-3, RF-5 |
| `mcpPendingOperations.test.js` | Crear propuesta; TTL expirado; 1 pendiente/usuario invalida anterior; confirm ok; confirm idempotente; confirm tras expiración | RF-4, RNF-5 |
| `mcpPendingOperations.test.js` | Saldo insuficiente en confirm; payload congelado no muta | RF-4, RF-5 |
| `mcpReads.test.js` | listMovements: 20 max, orden date/id DESC, sin wallet tx; truncated flag | RF-6 |
| `mcpReads.test.js` | getMonthlySummary: rango UTC, sin ahorros; fallo conversión | RF-7 |
| `mcpReads.test.js` | getSavingsTotal: 0 wallets → 0 ARS; ignora preferencia dashboard | RF-9 |
| `mcpOAuth.test.js` | Token inválido/revocado rechazado; hash no expone secreto | RF-2, RNF-1 |
| `mcpTenancy.test.js` | Usuario A no confirma pendiente de B; listados aislados | RF-14 (002) |
| `movements` / `savings` (extender) | create con `sourceChannel: 'mcp'` persistido | RF-11 |
| `mcpMessages.test.js` | Códigos error → español | RF-8 |

### 5.3 Backend — integración

| Escenario | RF |
|-----------|-----|
| `proposeExpense` + `confirmWrite` → Movement en BD con `sourceChannel=mcp` | RF-3, RF-4, RF-11 |
| `proposeSavingsWithdrawal` sin `linkedMovementId` | RF-5 |
| Revoke authorization → `confirmWrite` falla | RF-2, RF-10 |
| Mock `getRatesForConversion` para resumen (patrón spec 002 tests) | RF-7, RF-9 |

### 5.4 Frontend

| Suite | Casos | RF |
|-------|-------|-----|
| `useMcpConnections.test.ts` | Lista vacía, lista con items, revocación exitosa, error API | RF-10 |
| Smoke manual / opcional RTL | `AiConnections.tsx` render tabla y botón revocar | RF-10 |

### 5.5 QA manual (checklist pre-cierre — RNF-4)

Ejecutar en **ChatGPT**, **Claude Desktop**, **Cursor**, **OpenCode**:

1. OAuth completo hasta tool call autenticada.
2. `proposeExpense` → resumen → `confirmWrite` → ver movimiento en web.
3. `listMovements`, `getMonthlySummary`, `getSavingsTotal`.
4. Revocar en `AiConnections` → tools rechazan.
5. Mensajes de error en español ante categoría ambigua.

**RF:** RF-1, RF-2, RF-3–RF-10, RNF-4

### 5.6 Cobertura RF → tests (matriz)

| RF | Automatizado | Manual QA |
|----|--------------|-----------|
| RF-1 | mcpTools registro + auth reject | 4 clientes conectan |
| RF-2 | mcpOAuth.test.js | OAuth E2E por cliente |
| RF-3 | entityResolver + propose* | propose con categoría ambigua |
| RF-4 | mcpPendingOperations completo | confirm en cliente |
| RF-5 | propose savings + no link | retiro wallet |
| RF-6 | mcpReads list | listar en chat |
| RF-7 | mcpReads summary UTC | resumen en chat |
| RF-8 | mcpMessages | leer mensajes en cliente |
| RF-9 | mcpReads savings | getSavingsTotal en chat |
| RF-10 | useMcpConnections | revocar en UI |
| RF-11 | create sourceChannel | ver canal en BD/web |

---

## 6. Dependencias nuevas (principio constitución 1)

| Paquete | Uso | RF |
|---------|-----|-----|
| `@modelcontextprotocol/sdk` | Servidor MCP, tools, transporte HTTP | RF-1, RNF-4 |

OAuth se implementa con módulos Node estándar (`crypto`, `url`) + Sequelize, **sin** librería OAuth pesada adicional salvo que revisión de seguridad lo exija (documentar en PR si se añade).

---

## 7. Conformidad constitucional

| Principio | Cumplimiento en Fase 2 |
|-----------|------------------------|
| **1 Stack fijo** | Express+Sequelize+MySQL+JWT web; + SDK MCP documentado arriba |
| **2 Spec primero** | plan.md + API doc antes de merge de código |
| **3 Lógica separada** | `mcp/tools` delgados; dominio en `services/` |
| **4 Tests** | Matriz §5; `pnpm test` verde en back y front |
| **5 Migraciones** | §2.4; nunca ALTER manual en prod |
| **6 Tipado** | `AiConnections.tsx`, `mcpConnection.ts`, hooks TS |

---

## 8. Mapa RF → módulos (cierre)

| RF | Módulos principales |
|----|---------------------|
| RF-1 | `mcp/server.js`, `mcp/tools/*`, `v1/routes/mcp.js` |
| RF-2 | `services/mcpOAuth.js`, `models/mcpOAuth*`, `helpers/mcpAuth.js` |
| RF-3 | `mcp/tools/proposeIncome|Expense`, `mcpEntityResolver`, `mcpPendingOperations` |
| RF-4 | `mcpPendingOperations`, `mcp/tools/confirmWrite` |
| RF-5 | `mcp/tools/proposeSavings*`, `services/savings.js` |
| RF-6 | `mcpReads`, `mcp/tools/listMovements` |
| RF-7 | `mcpReads`, `utcMonthRange`, `mcp/tools/getMonthlySummary` |
| RF-8 | `helpers/mcpMessages.js` (todos los handlers) |
| RF-9 | `mcpReads`, `mcp/tools/getSavingsTotal`, `services/savings.js` |
| RF-10 | `AiConnections.tsx`, `mcpConnections` routes/controller |
| RF-11 | migraciones, `movements.js`, `savings.js` |

| RNF | Módulos / actividad |
|-----|---------------------|
| RNF-1 | TLS, token hash, scopes mínimos |
| RNF-2 | `sourceChannel` en modelos |
| RNF-3 | Delegación a servicios 002 |
| RNF-4 | SDK MCP + checklist §5.5 |
| RNF-5 | Idempotencia + mensajes error backend |
| RNF-6 | §5 completo |

---

## 9. Orden de implementación sugerido (para `tasks.md`)

1. Migraciones `sourceChannel` + tablas OAuth/pendientes.
2. `mcpOAuth` + middleware `mcpAuth` + tenant dual (JWT | MCP).
3. `mcpPendingOperations` + tests RF-4.
4. `mcpEntityResolver` + propose tools + tests RF-3/RF-5.
5. `confirmWrite` + integración movements/savings RF-11.
6. `mcpReads` + tools lectura RF-6/7/9.
7. Transporte MCP + registro 8 tools RF-1.
8. Front `AiConnections` RF-10.
9. API doc + QA manual 4 clientes.

---

## 10. Entrega 2.1 — Conexión accesible (plan técnico)

> **Spec:** RF-2 (B/C), RF-10 ampliado, RF-12 · **Decisiones:** PAT sin expiración; éxito OAuth en front `/ai-connections/success`.

### 10.1 Módulos nuevos / extendidos

```
back/
├── migrations/
│   └── create-mcp-personal-access-tokens.js   # ★ PAT
├── models/
│   └── mcpPersonalAccessToken.js
├── services/
│   ├── mcpPersonalAccessTokens.js           # ★ crear/listar/revocar/validar (máx. 5)
│   └── mcpSetup.js                            # ★ URLs + ejemplos por cliente
├── helpers/
│   └── mcpAuth.js                             # extender: OAuth token OR PAT
├── controllers/
│   └── mcpPersonalAccessTokens.js
├── v1/routes/
│   ├── mcpPersonalAccessTokens.js
│   └── mcpSetup.js
front/src/
├── types/
│   └── mcpPersonalAccessToken.ts
├── services/
│   └── mcpConnections.js                    # extender: PAT + setup + oauth URL
├── hooks/
│   └── useMcpConnections.ts                 # extender: wizard state, create PAT
├── pages/
│   ├── AiConnections.tsx                    # ★ asistente (tabs OAuth / Token)
│   └── AiConnectionSuccess.tsx                # ★ /ai-connections/success
└── pages/Sign.jsx o useAuth                   # ★ soporte ?next= post-login
```

### 10.2 Modelo `McpPersonalAccessToken`

```json
{
  "mcpPersonalAccessToken": {
    "id": 3,
    "idUser": 7,
    "label": "Notebook Cursor",
    "tokenPrefix": "ft_pat_a1b2",
    "tokenHash": "<sha256>",
    "revokedAt": null,
    "createdAt": "2026-08-29T22:00:00.000Z"
  }
}
```

- Secreto emitido una vez: `ft_pat_<random>` (prefijo visible en lista).
- Sin `expiresAt` en 2.1.

### 10.3 Flujo OAuth web (camino B)

```
/ai-connections → usuario elige «Cursor» → Conectar
  → window.open(/v1/mcp/oauth/authorize?...&approved=false) con JWT en query access_token
  → consent backend → redirect cliente OAuth
  → redirect front /ai-connections/success?client=cursor-desktop&status=connected
```

Alternativa: authorize redirige directo a `FRONT_URL/ai-connections/success` tras approve (query `code` solo para cliente; web success es informativa).

### 10.4 Flujo PAT (camino C)

```
POST /v1/mcp/personal-access-tokens { label }
  → { token, label, prefix } (token completo solo aquí)
  → UI muestra mcp.json ejemplo con headers.Authorization
  → Cliente MCP usa Bearer en /v1/mcp
```

### 10.5 `GET /v1/mcp/setup` (JWT web)

```json
{
  "mcpUrl": "https://api.example.com/v1/mcp",
  "oauthDiscoveryUrl": "https://api.example.com/.well-known/oauth-authorization-server",
  "clients": [
    { "clientId": "cursor-desktop", "label": "Cursor", "mcpJsonOAuth": { "...": "..." }, "mcpJsonPat": { "...": "..." } }
  ]
}
```

### 10.6 Decisiones técnicas 2.1

| ID | Decisión |
|----|----------|
| DT-11 | PAT en tabla propia; mismo middleware `mcpAuth` resuelve OAuth **o** PAT |
| DT-12 | Máx. 5 PAT activos por usuario; contador en servicio |
| DT-13 | Éxito OAuth: ruta front `/ai-connections/success` con query `client`, `status` |
| DT-14 | Login front: leer `?next=` y redirigir tras sign-in exitoso |
| DT-15 | PAT sin TTL; revocación manual única vía DELETE |

### 10.7 Tests 2.1

| Suite | Casos |
|-------|-------|
| `mcpPersonalAccessTokens.test.js` | crear, máx. 5, revocar, hash no expuesto, Bearer válido |
| `mcpAuth.test.js` | PAT válido/revocado; OAuth sigue funcionando |
| `useMcpConnections.test.ts` | crear PAT, lista unificada OAuth+PAT |
| `mcpSetup.test.js` | setup devuelve URLs y clientes |

### 10.8 Mapa RF 2.1 → módulos

| RF | Módulos |
|----|---------|
| RF-2 B | `AiConnections` wizard, `mcpOAuth` authorize, `AiConnectionSuccess` |
| RF-2 C | `mcpPersonalAccessTokens`, `mcpAuth` |
| RF-10 | `AiConnections.tsx`, `useMcpConnections`, `mcpSetup` |
| RF-12 | migración + servicio + rutas PAT |
