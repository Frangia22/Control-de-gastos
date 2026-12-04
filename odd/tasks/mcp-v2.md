# MCP v2 — confirmación, consultas y conexión

Objetivo: implementar la spec 006. Rama: `feat/mcp-ui-pwa`. Entrega: commits por unidad en la rama, sin push. Tests: `./node_modules/.bin/vitest run` en `back/` y en `front/`.

## Specs

S1. «La confirmación devolvió otra vez que `amount`, `detail`, `date` e `idWayToPay` están vacíos. Parece que `confirmWrite` no carga los datos de la operación pendiente antes de validar.»

S2. «ayer le dije que me diga el gasto total de Noviembre y no pudo porque la tool no le dejo.»

S3. «el select que te deja selecionar con que Auth0 conectar no muestra el label y el Auth0 al parecer no funciona»

S4. Spec 006, RF-1 a RF-9, en `specs/006-finance-tracking-mcp-v2/spec.md`.

## Tasks

- T1 — S1, S4 RF-1 RF-2 — inline — hecho. Vitest: parseStoredJson, mcpPendingOperations, mcpProposeTools, mcpTools.
- T2 — S2, S4 RF-3 RF-4 RF-5 RF-6 RF-9 — inline — hecho. mcpReads 17 tests, catálogo de 14 tools.
- T3 — S3, S4 RF-7 RF-8 — inline — hecho. OAuth sin `source=web`, códigos en tabla, refresh de un solo uso. El select usa `text-ft-text`.
- T4 — S4 RF-9 — inline — hecho. API_DOCUMENTATION actualizada. Front: AiConnections 6, Sign 7, mcpConnections 1. Back MCP tocado en verde.

## Log

L1. 2026-12-03. «Lo puedes implementar»
