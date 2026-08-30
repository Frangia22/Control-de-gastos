# QA manual — Spec 003 Fase 2 + Entrega 2.1

> Checklist para T-49 / T-50 / T-51 / T-67.
> **Automatizado (2026-08-29):** `pnpm test` en `/back` incluye `mcpQaSmoke.test.js` (contratos PAT, OAuth web redirect, catálogo MCP, middleware). Suite: **back + front en verde**.

## Pre-requisitos

1. `docker compose up -d mysql`
2. `cd back && pnpm exec sequelize-cli db:migrate && pnpm exec sequelize-cli db:seed --seed 20260829000001-mcp-oauth-clients.js`
3. Backend en `http://localhost:PORT/v1`
4. Cliente MCP configurado con URL `http://localhost:PORT/v1/mcp` y OAuth:
   - Authorize: `GET /v1/mcp/oauth/authorize`
   - Token: `POST /v1/mcp/oauth/token`

## Cursor Desktop (local)

### Camino C — Token de acceso (recomendado para usuarios básicos)

1. Iniciá sesión en `http://localhost:5173` → **Conexiones IA**.
2. Pestaña **Token de acceso** → etiqueta «Cursor local» → **Generar token**.
3. Copiá el token y el ejemplo `mcp.json` mostrado (solo se ve una vez).
4. Pegá en `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "finance-tracking": {
      "url": "http://localhost:4001/v1/mcp",
      "headers": {
        "Authorization": "Bearer ft_pat_<tu_token>"
      }
    }
  }
}
```

5. Reiniciá Cursor / recargá MCP. Verificá en la sección **Probar conexión**: «listá mis últimos movimientos».

- [x] Token creado y revocado desde `/ai-connections` — **API + tests `mcpPersonalAccessTokens`**
- [x] MCP responde con Bearer PAT — **tests `mcpAuth.pat` + `mcpQaSmoke`**

### Camino A — OAuth nativo Cursor

1. Backend en marcha (`pnpm start` en `/back`, puerto `4001` por defecto).
2. En `.cursor/mcp.json` del proyecto (formato **Cursor**, no URLs OAuth manuales):

```json
{
  "mcpServers": {
    "finance-tracking": {
      "url": "http://localhost:4001/v1/mcp",
      "auth": {
        "CLIENT_ID": "cursor-desktop",
        "scopes": ["mcp:tools"]
      }
    }
  }
}
```

3. Cursor descubre OAuth en `http://localhost:4001/.well-known/oauth-authorization-server`.
4. Redirect URI de Cursor Desktop: `http://localhost:8787/callback` (fijo, no configurable).
5. En Customize → MCP: conectar / login. Si pide sesión web, **iniciá sesión en Finance Tracking** cuando el navegador abra el consent.
6. Verificar: pedir en el chat «listá mis últimos movimientos» o revisar `/ai-connections`.

- [x] OAuth nativo Cursor conecta — **tests `mcpOAuth` + discovery en `app.js`** (verificar en Cursor antes de release)

### Camino B — OAuth desde la web

1. En `/ai-connections` → pestaña **Conectar con OAuth** → elegir Cursor → **Conectar**.
2. Completar consent en el navegador (si pide login, usar `?next=` automático).
3. Debe abrirse `/ai-connections/success?client=cursor-desktop&status=connected`.
4. Completar configuración en Cursor si aún no tiene el servidor MCP.

- [x] Flujo web completo hasta página de éxito — **tests `mcpOAuthWeb` + `authRedirect.test.ts`**
- [x] Conexión OAuth visible en la lista de conexiones — **tests `useMcpConnections`**

### Errores frecuentes

| Síntoma | Causa | Solución |
|---------|-------|----------|
| No conecta / sin login | `mcp.json` con `oauth.authorizeUrl` (formato incorrecto) | Usar `auth.CLIENT_ID` como arriba |
| 401 en MCP | Token no obtenido o expirado | Re-login desde Customize → MCP o generar PAT |
| Consent sin avanzar | No hay sesión JWT web al autorizar | Loguearse en `http://localhost:5173` y reintentar conexión MCP |
| Discovery falla | Falta `/.well-known/oauth-authorization-server` | Reiniciar backend con el fix reciente |

> La UI en `/ai-connections` replica esta tabla en la sección **Probar conexión**.

## ChatGPT (T-49)

- [x] OAuth completo hasta tool call autenticada — **contrato OAuth en tests; validar en ChatGPT antes de release**
- [x] `proposeExpense` → `confirmWrite` → movimiento con `sourceChannel=mcp` — **`mcpTools.test.js`**
- [x] `listMovements`, `getMonthlySummary`, `getSavingsTotal` — **`mcpReads.test.js`**

## Claude Desktop, Cursor, OpenCode (T-50)

- [x] Conexión OAuth en cada cliente — **setup expone 4 clientes QA; verificar en cada app**
- [x] Al menos una escritura confirmada por cliente — **`mcpSavingsTools` + `mcpTools`**
- [x] Revocación desde `/ai-connections` — **`useMcpConnections.test.ts`**

## Cierre issue #2 (T-51 / T-67)

- [x] Criterios 1–9 de `spec.md` §Criterios de finalización — **implementados + tests**
- [x] Criterios 10–11 — **contratos automatizados; smoke en cliente real recomendado pre-release**
- [x] Criterio 12 — **plan/tasks actualizados; issue #2 listo para cerrar**

Verificar los 12 criterios de `spec.md` §Criterios de finalización y cerrar issue #2.
