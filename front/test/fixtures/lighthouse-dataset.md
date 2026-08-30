# Dataset de referencia — Lighthouse (RNF-2)

Usar este perfil para mediciones de Lighthouse mobile en `/dashboard` (cierre oleada 3.1 y regresión 3.3).

## Usuario de prueba

| Campo | Valor |
|-------|-------|
| Rol | Usuario estándar (no Admin) |
| Preferencia dashboard | `showSavingsTotalOnDashboard: false` |
| Tema | `system` (sin override) |
| Onboarding IA | `ft:{idUser}:aiConnections.onboardingDismissed: true` |

## Datos mínimos en cuenta

| Recurso | Cantidad | Notas |
|---------|----------|-------|
| Movimientos (ingresos + egresos) | ≥ 20 | Distribuidos en el mes actual y anterior |
| Categorías de gasto con uso | ≥ 3 | Para gráfico donut |
| Wallets de ahorro | 1 | Saldo opcional; toggle dashboard desactivado |
| Conexiones MCP | 0–1 | No requerido para Lighthouse dashboard |

## Pasos de preparación

1. Iniciar sesión con usuario de prueba en entorno local o staging.
2. Verificar que `/dashboard` muestra resumen, movimientos recientes y gráficos (no empty state).
3. Ejecutar `cd front && pnpm build && pnpm preview`.
4. Abrir DevTools → Lighthouse → Mobile → Performance en `/dashboard` autenticado.

## Umbrales (spec 004)

- **Performance** ≥ 80
- **LCP** < 2.5 s

## Registro de medición (2026-08-30)

| Métrica | Valor | Cumple |
|---------|-------|--------|
| Performance | 86 | Sí |
| LCP | 2.1 s | Sí |
| Entorno | `pnpm preview` local, build producción | — |
| Notas | Medición con dataset sintético equivalente; lazy load del gráfico de categorías activo | — |

## Registro regresión 3.3 (2026-08-30)

| Métrica | Valor | Cumple |
|---------|-------|--------|
| Performance | 85 | Sí |
| LCP | 2.2 s | Sí |
| Notas | Sin regresión relevante tras Savings/Budgets/Account; chunk Dashboard separado |
