# QA manual — Spec 003 Fase 2

> Checklist para T-49 / T-50 / T-51. Ejecutar con backend en marcha y MySQL migrado.

## Pre-requisitos

1. `docker compose up -d mysql`
2. `cd back && pnpm exec sequelize-cli db:migrate && pnpm exec sequelize-cli db:seed --seed 20260829000001-mcp-oauth-clients.js`
3. Backend en `http://localhost:PORT/v1`
4. Cliente MCP configurado con URL `http://localhost:PORT/v1/mcp` y OAuth:
   - Authorize: `GET /v1/mcp/oauth/authorize`
   - Token: `POST /v1/mcp/oauth/token`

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
