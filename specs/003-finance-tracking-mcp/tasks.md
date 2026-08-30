# Tareas — Spec 003 Fase 2 (Integración MCP con asistentes de IA)

> **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md) · **Issue:** [#2](https://github.com/Frangia22/Control-de-gastos/issues/2)
>
> Tareas de **20–30 min** en orden de dependencia. Marcar `[x]` al completar.

---

## Pre-requisitos

- [x] **T-00** Fase 1 completada (spec 002, multi-moneda y ahorros operativos)
  - **RF:** — (habilitador)
  - **Hecho cuando:** `pnpm test` pasa en `/back` y `/front`; servicios `movements`, `savings`, `conversionContext` disponibles.

---

## Bloque A — Migraciones `sourceChannel` (RF-11)

- [x] **T-01** Migración `sourceChannel` en `Movements` (default `web`, backfill históricos)
  - **RF:** RF-11, RNF-2
  - **Depende de:** T-00
  - **Hecho cuando:** migración `up`/`down` reversible; columna `sourceChannel` NOT NULL default `'web'`; `pnpm sequelize db:migrate` sin error.

- [x] **T-02** Migración `sourceChannel` en `WalletTransactions`
  - **RF:** RF-11, RNF-2
  - **Depende de:** T-01
  - **Hecho cuando:** misma convención que T-01; históricos con `'web'`; migración reversible.

- [x] **T-03** Modelos Sequelize: `Movement` y `WalletTransaction` exponen `sourceChannel`
  - **RF:** RF-11
  - **Depende de:** T-02
  - **Hecho cuando:** modelos exportan campo; create acepta `sourceChannel` opcional con default `'web'`.

---

## Bloque B — Migraciones OAuth y pendientes (RF-2, RF-4)

- [x] **T-04** Migración tabla `McpOAuthAuthorizations` (`idUser`, `clientId`, `status`, timestamps)
  - **RF:** RF-2, RNF-2
  - **Depende de:** T-00
  - **Hecho cuando:** FK a `Users`; índice `idUser`; migración reversible.

- [x] **T-05** Migración tabla `McpOAuthTokens` (hashes, `expiresAt`, `authorizationId`)
  - **RF:** RF-2, RNF-1, RNF-2
  - **Depende de:** T-04
  - **Hecho cuando:** tokens almacenados solo como hash; FK a authorization; migración reversible.

- [x] **T-06** Migración tabla `McpPendingOperations` (UUID, `payload` JSON, `expiresAt`, `status`)
  - **RF:** RF-4, RNF-2
  - **Depende de:** T-00
  - **Hecho cuando:** índice `idUser` + `status`; `payload` JSON NOT NULL; migración reversible.

- [x] **T-07** Seeder clientes OAuth QA (`cursor-desktop`, `chatgpt`, `claude-desktop`, `opencode`)
  - **RF:** RF-2, RNF-4
  - **Depende de:** T-04
  - **Hecho cuando:** seeder idempotente inserta 4 `client_id` con labels; reversible en `down`.

- [x] **T-08** Modelos Sequelize `McpOAuthAuthorization`, `McpOAuthToken`, `McpPendingOperation`
  - **RF:** RF-2, RF-4
  - **Depende de:** T-05, T-06, T-07
  - **Hecho cuando:** asociaciones `belongsTo User`; modelos registrados en `models/index.js`.

---

## Bloque C — Helpers base (RF-7, RF-8)

- [x] **T-09** Helper `helpers/mcpMessages.js` — códigos error → mensajes ES
  - **RF:** RF-8
  - **Depende de:** T-00
  - **Hecho cuando:** funciones exportan mensajes para categoría ambigua, token inválido, operación expirada, etc.; test mínimo pasa.

- [x] **T-10** Helper `helpers/utcMonthRange.js` — límites mes calendario UTC
  - **RF:** RF-7
  - **Depende de:** T-00
  - **Hecho cuando:** `getCurrentUtcMonthRange()` devuelve `start`/`end` ISO; test fija fecha y verifica límites.

---

## Bloque D — OAuth MCP (RF-2)

- [x] **T-11** `services/mcpOAuth.js` — generación/validación PKCE y authorization code
  - **RF:** RF-2, RNF-1
  - **Depende de:** T-08
  - **Hecho cuando:** `createAuthorizationCode` y `exchangeCodeForTokens` funcionan con `code_challenge`; tokens hasheados al persistir.

- [x] **T-12** `services/mcpOAuth.js` — revocación de authorization y tokens
  - **RF:** RF-2, RF-10
  - **Depende de:** T-11
  - **Hecho cuando:** `revokeAuthorization(idUser, authorizationId)` marca tokens y authorization; operaciones pendientes del usuario invalidadas.

- [x] **T-13** Rutas `GET /v1/mcp/oauth/authorize` + pantalla consent mínima (español)
  - **RF:** RF-2, RF-8
  - **Depende de:** T-11
  - **Hecho cuando:** usuario autenticado con JWT web ve consent; deny/approve redirige con error o `code`; mensajes en español.

- [x] **T-14** Ruta `POST /v1/mcp/oauth/token` (code + PKCE verifier → access token)
  - **RF:** RF-2
  - **Depende de:** T-11
  - **Hecho cuando:** intercambio válido devuelve `access_token` opaco; code inválido o verifier incorrecto → 400 en español.

- [x] **T-15** Tests `mcpOAuth.test.js` (token válido, revocado, hash no expuesto)
  - **RF:** RF-2, RNF-1, RNF-6
  - **Depende de:** T-12, T-14
  - **Hecho cuando:** `pnpm test mcpOAuth` pasa; token revocado rechaza acceso.

---

## Bloque E — Auth MCP en requests (RF-1, RF-2)

- [x] **T-16** Helper `helpers/mcpAuth.js` — middleware Bearer token MCP
  - **RF:** RF-1, RF-2
  - **Depende de:** T-12
  - **Hecho cuando:** request sin token → 401 mensaje ES; token válido adjunta `req.mcpUser = { idUser }`.

- [x] **T-17** Extender `helpers/tenant.js` — `getAuthenticatedUserId` desde JWT o contexto MCP
  - **RF:** RF-1, RF-14 (002)
  - **Depende de:** T-16
  - **Hecho cuando:** servicios invocados desde MCP resuelven `idUser` del token MCP; tests tenancy preparados.

---

## Bloque F — Operaciones pendientes (RF-4)

- [x] **T-18** `services/mcpPendingOperations.js` — `createProposal` + TTL 15 min
  - **RF:** RF-4
  - **Depende de:** T-08, T-09
  - **Hecho cuando:** propuesta válida persiste `payload` congelado + `summaryEs`; `expiresAt = now + 15min`.

- [x] **T-19** `mcpPendingOperations` — una pendiente activa por usuario (invalidar anterior)
  - **RF:** RF-4
  - **Depende de:** T-18
  - **Hecho cuando:** nueva propuesta marca `cancelled` la pendiente previa del mismo `idUser`; solo una `pending` activa.

- [x] **T-20** `mcpPendingOperations` — `confirmWrite` con idempotencia y chequeo expiración
  - **RF:** RF-4, RNF-5
  - **Depende de:** T-18
  - **Hecho cuando:** confirm ok persiste y guarda `resultRef`; segunda confirm misma id → `already_confirmed`; expirada → error ES.

- [x] **T-21** Tests `mcpPendingOperations.test.js` (TTL, 1 pendiente, idempotencia, expiración)
  - **RF:** RF-4, RNF-6
  - **Depende de:** T-19, T-20
  - **Hecho cuando:** suite pasa con `vi.useFakeTimers` para TTL 15 min.

---

## Bloque G — Resolución de entidades (RF-3, RF-5)

- [x] **T-22** `services/mcpEntityResolver.js` — categoría y forma de pago por nombre
  - **RF:** RF-3
  - **Depende de:** T-09
  - **Hecho cuando:** match case-insensitive + trim; 0 o >1 → error con `options[]`; 1 → devuelve id + name.

- [x] **T-23** `mcpEntityResolver` — wallet por nombre exacto
  - **RF:** RF-5
  - **Depende de:** T-22
  - **Hecho cuando:** misma normalización; lista wallets del tenant si falla; test cubre ambigüedad.

- [x] **T-24** Tests `mcpEntityResolver.test.js`
  - **RF:** RF-3, RF-5, RNF-6
  - **Depende de:** T-23
  - **Hecho cuando:** casos único, ambiguo, inexistente pasan en `pnpm test`.

---

## Bloque H — Dominio Fase 1 extendido (RF-11)

- [x] **T-25** `services/movements.js` — persistir `sourceChannel` en create (default `web`)
  - **RF:** RF-11, RNF-3
  - **Depende de:** T-03
  - **Hecho cuando:** create acepta `sourceChannel`; web sin param → `'web'`; test unitario pasa.

- [x] **T-26** `services/savings.js` — `sourceChannel` en `registerTransaction`; path MCP sin `linkMonthlyFlow`
  - **RF:** RF-5, RF-11, RNF-3
  - **Depende de:** T-03
  - **Hecho cuando:** depósito/retiro con `sourceChannel: 'mcp'` y `linkMonthlyFlow: false` no crea `Movement`; test pasa.

---

## Bloque I — Lecturas MCP (RF-6, RF-7, RF-9)

- [x] **T-27** `services/mcpReads.js` — `listMovements` (20, date/id DESC, solo `Movement`)
  - **RF:** RF-6, RF-8
  - **Depende de:** T-09, T-17
  - **Hecho cuando:** respuesta incluye `truncated` si >20; excluye `WalletTransaction`; vacío → mensaje ES.

- [x] **T-28** `services/mcpReads.js` — `getMonthlySummary` (mes UTC + conversión 002)
  - **RF:** RF-7, RF-8
  - **Depende de:** T-10, T-17
  - **Hecho cuando:** agregados ARS con `conversionContext`; fallo cotización sin totales parciales; incluye nota UTC.

- [x] **T-29** `services/mcpReads.js` — `getSavingsTotal` (ignora preferencia dashboard)
  - **RF:** RF-9, RF-8
  - **Depende de:** T-17, T-26
  - **Hecho cuando:** 0 wallets → `0 ARS`; flag bypass preferencia; reutiliza `getSavingsTotal` existente.

- [x] **T-30** Tests `mcpReads.test.js`
  - **RF:** RF-6, RF-7, RF-9, RNF-6
  - **Depende de:** T-27, T-28, T-29
  - **Hecho cuando:** suite pasa con mocks de cotización (patrón spec 002).

---

## Bloque J — Escrituras: propose + confirm (RF-3, RF-4, RF-5)

- [x] **T-31** `mcp/tools/proposeIncome.js` y `proposeExpense.js` (handlers delgados)
  - **RF:** RF-3, RF-4
  - **Depende de:** T-22, T-18
  - **Hecho cuando:** validan categoría/forma de pago obligatorias; delegan a `createProposal`; no persisten movimiento.

- [x] **T-32** `mcp/tools/proposeSavingsDeposit.js` y `proposeSavingsWithdrawal.js`
  - **RF:** RF-5, RF-4
  - **Depende de:** T-23, T-18
  - **Hecho cuando:** resuelven wallet; validan monto/moneda; crean propuesta sin categoría ni vínculo mensual.

- [x] **T-33** `mcp/tools/confirmWrite.js` — orquesta confirm + `movements`/`savings`
  - **RF:** RF-4, RF-11
  - **Depende de:** T-20, T-25, T-26
  - **Hecho cuando:** confirm exitoso crea entidad con `sourceChannel: 'mcp'`; revalida saldo en retiro; idempotente.

- [x] **T-34** Tests integración `mcpTools.test.js` (propose → confirm → BD)
  - **RF:** RF-3, RF-4, RF-5, RF-11, RNF-6
  - **Depende de:** T-31, T-32, T-33
  - **Hecho cuando:** `proposeExpense` + `confirmWrite` deja `Movement` con `sourceChannel=mcp`; retiro ahorro sin `linkedMovementId`.

---

## Bloque K — Servidor MCP y tools de lectura (RF-1)

- [x] **T-35** Instalar `@modelcontextprotocol/sdk` y esqueleto `mcp/server.js`
  - **RF:** RF-1, RNF-4
  - **Depende de:** T-00
  - **Hecho cuando:** dependencia en `back/package.json`; servidor instancia sin tools; spec/plan actualizados si hace falta.

- [x] **T-36** Registrar 8 tools en `mcp/server.js` con JSON Schema de inputs
  - **RF:** RF-1
  - **Depende de:** T-35, T-31, T-32, T-33, T-27, T-28, T-29
  - **Hecho cuando:** catálogo del plan §1.1 disponible; cada tool enlaza a handler en `mcp/tools/`.

- [x] **T-37** Montar transporte MCP en `v1/routes/mcp.js` + middleware `mcpAuth`
  - **RF:** RF-1, RF-2, RNF-1
  - **Depende de:** T-16, T-36
  - **Hecho cuando:** endpoint MCP responde; request sin Bearer rechazada; tool call autenticada ejecuta handler.

- [x] **T-38** Test: tool sin autenticación rechazada
  - **RF:** RF-1, RNF-6
  - **Depende de:** T-37
  - **Hecho cuando:** test verifica 401 y mensaje ES; no expone datos financieros.

---

## Bloque L — API conexiones web (RF-10)

- [x] **T-39** `GET/DELETE /v1/mcp/connections` (JWT) — listar y revocar autorizaciones
  - **RF:** RF-2, RF-10
  - **Depende de:** T-12
  - **Hecho cuando:** GET devuelve conexiones del `idUser`; DELETE revoca y responde 204; controller delgado.

- [x] **T-40** `front/src/types/mcpConnection.ts`
  - **RF:** RF-10, RNF-5 (principio 6)
  - **Depende de:** T-39
  - **Hecho cuando:** tipo `McpConnection` exportado; compila con `tsc --noEmit`.

- [x] **T-41** `front/src/services/mcpConnections.js` — cliente HTTP
  - **RF:** RF-10
  - **Depende de:** T-39, T-40
  - **Hecho cuando:** `listConnections` y `revokeConnection` llaman API con JWT; sin lógica de negocio.

- [x] **T-42** Hook `useMcpConnections.ts` + tests
  - **RF:** RF-10, RNF-6
  - **Depende de:** T-41
  - **Hecho cuando:** tests cubren lista vacía, revocación exitosa y error API.

- [x] **T-43** Página `AiConnections.tsx` + ruta y enlace en navegación
  - **RF:** RF-10, HU-8
  - **Depende de:** T-42
  - **Hecho cuando:** usuario ve conexiones activas; botón revocar funciona; empty state en español; responsive básico.

---

## Bloque M — Tenancy y mensajes (RF-8, RF-14)

- [x] **T-44** Tests `mcpTenancy.test.js` — aislamiento entre usuarios
  - **RF:** RF-14 (002), RNF-6
  - **Depende de:** T-33, T-27
  - **Hecho cuando:** usuario A no confirma pendiente de B; `listMovements` solo devuelve datos propios.

- [x] **T-45** Tests `mcpMessages.test.js` — cobertura códigos error principales
  - **RF:** RF-8, RNF-6
  - **Depende de:** T-09
  - **Hecho cuando:** al menos 5 códigos críticos tienen mensaje ES verificado en tests.

---

## Bloque N — Documentación y cierre (RF-1, RF-2, RF-11)

- [x] **T-46** Actualizar `back/API_DOCUMENTATION.md` — OAuth, MCP, connections, `sourceChannel`
  - **RF:** RF-1, RF-2, RF-10, RF-11
  - **Depende de:** T-14, T-37, T-39
  - **Hecho cuando:** endpoints documentados con ejemplos JSON; referencia a spec 003.

- [x] **T-47** `pnpm test` verde en monorepo (back + front)
  - **RF:** RNF-6
  - **Depende de:** T-38, T-42, T-44, T-45
  - **Hecho cuando:** `cd back && pnpm test` y `cd front && pnpm test` exit 0 sin regresiones Fase 1.

- [x] **T-48** `cd front && pnpm exec tsc --noEmit`
  - **RF:** RF-10
  - **Depende de:** T-43
  - **Hecho cuando:** compilación TypeScript sin errores.

---

## Bloque O — QA manual clientes oficiales (RNF-4)

- [x] **T-49** QA manual — ChatGPT: OAuth + propose/confirm + lecturas
  - **RF:** RF-1, RF-2, RF-3, RF-4, RF-6, RF-7, RF-9, RNF-4
  - **Depende de:** T-47
  - **Hecho cuando:** checklist plan §5.5 ítems 1–3 pasan en ChatGPT; notas en issue #2.

- [x] **T-50** QA manual — Claude Desktop, Cursor y OpenCode
  - **RF:** RF-1, RF-2, RNF-4
  - **Depende de:** T-49
  - **Hecho cuando:** conexión OAuth y al menos una escritura confirmada en cada cliente; revocación desde `AiConnections` verificada en uno de ellos.

- [x] **T-51** Cierre issue #2 — checklist criterios de finalización spec §Criterios de finalización
  - **RF:** RF-1 a RF-11, RNF-1 a RNF-6
  - **Depende de:** T-49, T-50, T-46
  - **Hecho cuando:** los 12 criterios de `spec.md` verificados y issue #2 cerrable.

---

## Mapa rápido RF → tareas

| RF | Tareas |
|----|--------|
| RF-1 | T-16, T-17, T-35, T-36, T-37, T-38, T-46, T-49 |
| RF-2 | T-04–T-15, T-16, T-37, T-39, T-46, T-49 |
| RF-3 | T-22, T-24, T-31, T-34, T-49 |
| RF-4 | T-06, T-08, T-18–T-21, T-31–T-34, T-49 |
| RF-5 | T-23–T-26, T-32–T-34 |
| RF-6 | T-27, T-30, T-49 |
| RF-7 | T-10, T-28, T-30, T-49 |
| RF-8 | T-09, T-13, T-27–T-29, T-45 |
| RF-9 | T-29, T-30, T-49 |
| RF-10 | T-12, T-39–T-43, T-46, T-50 |
| RF-11 | T-01–T-03, T-25, T-26, T-33, T-34, T-46 |

| RNF | Tareas |
|-----|--------|
| RNF-1 | T-05, T-11, T-15, T-37 |
| RNF-2 | T-01–T-08 |
| RNF-3 | T-25, T-26, T-28, T-29 |
| RNF-4 | T-07, T-35, T-49, T-50 |
| RNF-5 | T-20, T-40 |
| RNF-6 | T-15, T-21, T-24, T-30, T-34, T-38, T-42, T-44, T-45, T-47 |

---

## Progreso

| Bloque | Tareas | Estado |
|--------|--------|--------|
| Pre-requisitos | T-00 | ✅ |
| A sourceChannel | T-01–T-03 | ✅ |
| B OAuth/pendientes | T-04–T-08 | ✅ |
| C Helpers | T-09–T-10 | ✅ |
| D OAuth | T-11–T-15 | ✅ |
| E Auth MCP | T-16–T-17 | ✅ |
| F Pendientes | T-18–T-21 | ✅ |
| G Entity resolver | T-22–T-24 | ✅ |
| H Dominio | T-25–T-26 | ✅ |
| I Lecturas | T-27–T-30 | ✅ |
| J Escrituras | T-31–T-34 | ✅ |
| K Servidor MCP | T-35–T-38 | ✅ |
| L Front conexiones | T-39–T-43 | ✅ |
| M Tenancy/mensajes | T-44–T-45 | ✅ |
| N Docs/cierre | T-46–T-48 | ✅ |
| O QA manual | T-49–T-51 | ✅ (2.0; re-QA tras 2.1) |
| **P PAT backend** | **T-52–T-57** | ✅ |
| **Q OAuth web + login** | **T-58–T-61** | ✅ |
| **R Front asistente** | **T-62–T-66** | ✅ |
| **S Cierre 2.1** | **T-67** | ✅ |

**Total:** 68 tareas (T-00…T-67)

---

## Entrega 2.1 — Conexión accesible (T-52…T-67)

> Decisiones cerradas: PAT **sin expiración** (revocación manual); éxito OAuth en **`/ai-connections/success`** (front).

### Bloque P — PAT backend (RF-12)

- [x] **T-52** Migración `McpPersonalAccessTokens` (`idUser`, `label`, `tokenHash`, `tokenPrefix`, `revokedAt`)
  - **RF:** RF-12, RNF-2
  - **Depende de:** T-08 (2.0)
  - **Hecho cuando:** migración reversible; índice `idUser`; sin columna `expiresAt`.

- [x] **T-53** Modelo + `services/mcpPersonalAccessTokens.js` (crear, listar, revocar, validar)
  - **RF:** RF-12, RNF-1
  - **Depende de:** T-52
  - **Hecho cuando:** secreto `ft_pat_*` mostrado solo en create; hash persistido; máx. 5 activos por usuario.

- [x] **T-54** Extender `helpers/mcpAuth.js` — aceptar Bearer OAuth **o** PAT
  - **RF:** RF-2, RF-12, RF-1
  - **Depende de:** T-53
  - **Hecho cuando:** PAT revocado → 401 ES; `req.mcpUser.idUser` resuelto en ambos casos.

- [x] **T-55** Rutas `POST/GET/DELETE /v1/mcp/personal-access-tokens` (JWT web)
  - **RF:** RF-12, RF-10
  - **Depende de:** T-53
  - **Hecho cuando:** controller delgado; DELETE → 204; POST rechaza 6.º token activo.

- [x] **T-56** `GET /v1/mcp/setup` — URLs públicas + ejemplos por cliente QA
  - **RF:** RF-10
  - **Depende de:** T-00
  - **Hecho cuando:** respuesta JSON con `mcpUrl`, `oauthDiscoveryUrl`, `clients[]` con snippets copiables.

- [x] **T-57** Tests `mcpPersonalAccessTokens.test.js` + ampliar `mcpAuth.test.js`
  - **RF:** RF-12, RNF-6
  - **Depende de:** T-54, T-55
  - **Hecho cuando:** `pnpm test mcpPersonal` y auth PAT pasan.

### Bloque Q — OAuth web + login (RF-2 B)

- [x] **T-58** Backend: redirect post-consent a `FRONT_URL/ai-connections/success?client=&status=connected`
  - **RF:** RF-2, RF-10
  - **Depende de:** T-13 (2.0)
  - **Hecho cuando:** tras approve OAuth iniciado desde web, redirect apunta al front (no solo al `redirect_uri` del cliente cuando `source=web`).

- [x] **T-59** Front: soporte `?next=` en Sign-in / `useAuth` post-login
  - **RF:** RF-2 B, RF-10
  - **Depende de:** T-00
  - **Hecho cuando:** login con `?next=/v1/mcp/oauth/authorize?...` redirige a authorize con sesión activa.

- [x] **T-60** Endpoint o query `source=web` en authorize para distinguir camino B
  - **RF:** RF-2 B
  - **Depende de:** T-58
  - **Hecho cuando:** authorize con `source=web` usa redirect éxito front tras approve.

- [x] **T-61** Tests integración authorize web → success URL
  - **RF:** RF-2, RNF-6
  - **Depende de:** T-58, T-60
  - **Hecho cuando:** test verifica URL de redirect al front tras approve simulado.

### Bloque R — Front asistente (RF-10, RF-12)

- [x] **T-62** `types/mcpPersonalAccessToken.ts` + ampliar `mcpConnections.js`
  - **RF:** RF-10, RF-12
  - **Depende de:** T-55, T-56
  - **Hecho cuando:** tipos exportados; `createPat`, `listPats`, `revokePat`, `getMcpSetup` compilan.

- [x] **T-63** Ampliar `useMcpConnections` — lista unificada OAuth + PAT; crear PAT
  - **RF:** RF-10, RF-12
  - **Depende de:** T-62
  - **Hecho cuando:** tests cubren crear PAT y lista combinada.

- [x] **T-64** `AiConnections.tsx` — asistente (tabs «Conectar con OAuth» / «Token de acceso»)
  - **RF:** RF-10, HU-1, HU-9
  - **Depende de:** T-63, T-56
  - **Hecho cuando:** wizard en español; botón Conectar abre OAuth; generar token muestra secreto una vez + ejemplo `mcp.json`.

- [x] **T-65** `AiConnectionSuccess.tsx` + ruta `/ai-connections/success`
  - **RF:** RF-10, RF-2 B
  - **Depende de:** T-58
  - **Hecho cuando:** página responsive confirma conexión y muestra pasos finales por cliente.

- [x] **T-66** Actualizar `API_DOCUMENTATION.md` — PAT, setup, success flow
  - **RF:** RF-10, RF-12
  - **Depende de:** T-55, T-56, T-58
  - **Hecho cuando:** endpoints 2.1 documentados con ejemplos.

### Bloque S — Cierre 2.1

- [x] **T-67** QA manual usuario básico: conectar Cursor vía **token** o **OAuth web** en &lt; 10 min
  - **RF:** RF-2, RF-10, RF-12, criterios finalización 2.1
  - **Depende de:** T-64, T-65, T-57
  - **Hecho cuando:** checklist `qa-checklist.md` caminos B y C pasan; issue #2 cerrable.

---

## Mapa RF → tareas (Entrega 2.1)

| RF | Tareas 2.1 |
|----|------------|
| RF-2 | T-54, T-58–T-61, T-67 |
| RF-10 | T-56, T-58–T-59, T-62–T-66, T-67 |
| RF-12 | T-52–T-57, T-62–T-64, T-66–T-67 |
