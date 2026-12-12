# Specs — Gobernanza

Convenciones para escribir, mantener y verificar especificaciones en este proyecto. Alineado con `docs/constitution.md` (principio 2).

## Spec activa

La **spec activa para el MCP** es `specs/007-finance-tracking-mcp-v3/`, que extiende la `specs/006-finance-tracking-mcp-v2/` (no la reemplaza). La de UI/UX sigue siendo `specs/004-finance-tracking-ui-ux/`, y la de biometría `specs/005-finance-tracking-biometric-sign-in/`. Las specs **001–003** quedan como referencia de dominio, API y del MVP de MCP.

| Spec | Estado | Alcance |
|------|--------|---------|
| `specs/008-finance-tracking-dashboard-pending/` | **ACTIVA** | Dashboard: bloque «Por pagar» mobile-first, skeleton y A11y |
| `specs/009-finance-tracking-breakdown-contract/` | **BORRADOR** | Un solo contrato para el desglose de gastos por categoría; retira `by=day` (pendiente de aprobación) |
| `specs/007-finance-tracking-mcp-v3/` | **ACTIVA** | MCP v3: corregir, saldar y borrar movimientos; desglose por categoría; presupuestos y wallets |
| `specs/006-finance-tracking-mcp-v2/` | **ACTIVA** | MCP v2: confirmación, consultas históricas, catálogo y OAuth usable |
| `specs/005-finance-tracking-biometric-sign-in/` | **ACTIVA** | Ingreso con biometría (WebAuthn) |
| `specs/004-finance-tracking-ui-ux/` | **ACTIVA** | Fase 3 — UI, UX y accesibilidad |
| `specs/003-finance-tracking-mcp/` | `FASE 2 COMPLETA` | MCP y Conexiones IA (dominio/API); referencia; no destino de nuevos RF de Fase 3 |
| `specs/002-finance-tracking-multimoney/` | `FASE 1 COMPLETA` | Multi-moneda y ahorros (referencia) |
| `specs/001-finance-tracking/` | `FASE 0 COMPLETA` | Fundación (referencia) |

Cuando una nueva spec reemplace a la activa, se crea `specs/00N-nombre/` y se marca la anterior como `SUPERSEDED` en su `spec.md`.

## Estructura de una spec

```
specs/00N-nombre/
├── spec.md              # Requisitos de la fase actual (entregables verificables)
├── plan.md              # Plan técnico: módulos, datos, decisiones, tests
├── tasks.md             # Tareas de implementación en orden de dependencia
├── phase-1-design.md    # Diseño acordado de fases futuras (opcional)
└── movements.md         # Contrato de dominio de movimientos (as-is + previsto)
```

Cada carpeta debe tener al menos `spec.md`. Los documentos hermanos se referencian desde `spec.md` en la tabla **Documentos de esta spec**.

## Estados por requisito

Todo requisito funcional debe marcarse con uno de estos estados:

| Estado | Significado | Verificable en Fase 0 |
|--------|-------------|------------------------|
| `ENTREGABLE FASE 0` | Debe implementarse o documentarse para cerrar la fase actual | Sí |
| `ENTREGABLE OLEADA 3.x` | Debe implementarse para cerrar la oleada indicada (specs multi-oleada, p. ej. 004) | Sí |
| `IMPLEMENTADO` | Comportamiento vigente en código; la spec lo describe | Sí |
| `PREVISTO` | Diseño acordado; no exige implementación hasta su fase | Solo como documentado |
| `DEPRECATED` | Reemplazado; se mantiene por trazabilidad histórica | No aplica |

Un requisito `PREVISTO` no bloquea el cierre de Fase 0. Un requisito `IMPLEMENTADO` debe coincidir con el código vigente.

## Flujo spec → código → API

```
1. Actualizar spec activa (contrato, estados, criterios EARS)
        ↓
2. Implementar o ajustar código según la spec
        ↓
3. Verificar alineación con documentación de API
        ↓
4. Agregar o actualizar tests del comportamiento tocado
```

**Reglas:**

- Ningún cambio de contrato (API, modelos, formatos) sin actualizar la spec activa primero.
- Ninguna dependencia nueva sin actualizar la spec activa (constitución, principio 1).
- Si no existe spec de dominio para un endpoint, actualizar `back/API_DOCUMENTATION.md` en el mismo PR (regla transitoria de la constitución).

## Spec de movimientos (`movements.md`)

Documento de dominio que describe el comportamiento **as-is** de ingresos y egresos, más contratos `PREVISTO` (ej. moneda) definidos en `phase-1-design.md`.

- **Fuente de verdad** para el dominio de movimientos.
- `back/API_DOCUMENTATION.md` debe **referenciar** `movements.md` como fuente de verdad, no duplicar contratos.
- Al implementar multi-moneda (Fase 1), actualizar el estado del atributo de moneda de `PREVISTO` a `IMPLEMENTADO` sin reescribir el documento desde cero.

## Formato de requisitos

- Identificadores: `RF-N` (funcionales), `RNF-N` (no funcionales), `HU-N` (historias de usuario).
- Criterios de aceptación en notación **EARS**, en español.
- Mensajes al usuario en español; identificadores técnicos y contratos de API en inglés.
- Decisiones cerradas en tabla **Decisiones resueltas** al final del documento correspondiente.

## Cómo agregar una nueva spec

1. Crear `specs/00N-nombre/spec.md` con contexto, requisitos y criterios de finalización.
2. Marcar la spec anterior como `SUPERSEDED` si la reemplaza.
3. Referenciar issues de GitHub relacionadas.
4. Actualizar esta tabla de specs activas.

## Relación con la constitución

Ver sección [Conformidad constitucional](./002-finance-tracking-multimoney/spec.md#conformidad-constitucional) en la spec activa (002). Principios aplicables durante el trabajo con specs:

- **Principio 1:** nueva dependencia → actualizar spec activa primero.
- **Principio 2:** spec antes que código; API doc referencia, no duplica.
- **Principio 6:** nuevos componentes en `.tsx`; tipos en `front/src/types/`.

## Relación con issues de fundación

| Issue | Entregable en spec |
|-------|-------------------|
| #4 Bootstrap specs | Este README + [movements.md](./001-finance-tracking/movements.md) |
| #5 TypeScript | RF-4, RF-5 en `spec.md` |
| #6 Tests | RF-12, RF-13 en `spec.md` |
| #7 Decisiones dominio | [phase-1-design.md](./001-finance-tracking/phase-1-design.md) (histórico) → [spec 002](./002-finance-tracking-multimoney/spec.md) |
| #1 Multi-moneda | [spec 002](./002-finance-tracking-multimoney/spec.md) Entrega 1 |
| #3 Ahorros | [spec 002](./002-finance-tracking-multimoney/spec.md) Entrega 2 |
| #2 Integración MCP | [spec 003](./003-finance-tracking-mcp/spec.md) Fase 2 |
| #8 UI/UX/A11y | [spec 004](./004-finance-tracking-ui-ux/spec.md) Fase 3 |
