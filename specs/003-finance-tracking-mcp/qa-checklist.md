# QA manual — Spec 003 Fase 2

> Checklist para T-49 / T-50 / T-51. Ejecutar con backend en marcha y MySQL migrado.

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

5. Reiniciá Cursor / recargá MCP. Verificá: «listá mis últimos movimientos».

- [ ] Token creado y revocado desde `/ai-connections`
- [ ] MCP responde con Bearer PAT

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

- [ ] OAuth nativo Cursor conecta

### Camino B — OAuth desde la web

1. En `/ai-connections` → pestaña **Conectar con OAuth** → elegir Cursor → **Conectar**.
2. Completar consent en el navegador (si pide login, usar `?next=` automático).
3. Debe abrirse `/ai-connections/success?client=cursor-desktop&status=connected`.
4. Completar configuración en Cursor si aún no tiene el servidor MCP.

- [ ] Flujo web completo hasta página de éxito
- [ ] Conexión OAuth visible en la lista de conexiones

### Errores frecuentes

| Síntoma | Causa | Solución |
|---------|-------|----------|
| No conecta / sin login | `mcp.json` con `oauth.authorizeUrl` (formato incorrecto) | Usar `auth.CLIENT_ID` como arriba |
| 401 en MCP | Token no obtenido o expirado | Re-login desde Customize → MCP |
| Consent sin avanzar | No hay sesión JWT web al autorizar | Loguearse en `http://localhost:5173` y reintentar conexión MCP |
| Discovery falla | Falta `/.well-known/oauth-authorization-server` | Reiniciar backend con el fix reciente |

## ChatGPT (T-49)

- [ ] OAuth completo hasta tool call autenticada
- [ ] `proposeExpense` → `confirmWrite` → movimiento visible en web con `sourceChannel=mcp`
- [ ] `listMovements`, `getMonthlySummary`, `getSavingsTotal`

## Claude Desktop, Cursor, OpenCode (T-50)

- [ ] Conexión OAuth en cada cliente
- [ ] Al menos una escritura confirmada por cliente
- [ ] Revocación desde `/ai-connections` verificada en uno de ellos

## Cierre issue #2 (T-51)

Verificar los 12 criterios de `spec.md` §Criterios de finalización y cerrar issue #2.
