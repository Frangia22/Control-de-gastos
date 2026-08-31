# Plan técnico — Spec 004 Fase 3 (UI, UX y accesibilidad)

> **Estado:** `ACTIVA`
> **Spec:** [spec.md](./spec.md) · **Tareas:** [tasks.md](./tasks.md)
> **Constitución:** [docs/constitution.md](../../docs/constitution.md)
> **Fundación:** [spec 001](../001-finance-tracking/spec.md) · [spec 002](../002-finance-tracking-multimoney/spec.md) · [spec 003](../003-finance-tracking-mcp/spec.md)
> **Issue:** [#8](https://github.com/Frangia22/Control-de-gastos/issues/8)

## Objetivo del plan

Describir **cómo** implementar la Fase 3 (UI/UX/A11y) sobre el monorepo existente **sin cambiar contratos de API ni reglas de negocio** (specs 001–003), cubriendo **RF-1 a RF-10** y **RNF-1 a RNF-7**, en tres oleadas (3.1 → 3.2 → 3.3) más 3.4 opcional.

**Alcance:** capa de presentación en `/front` (design system, shell, páginas, hooks de UI, preferencias locales), tests de UI/a11y, checklist manual y mediciones Lighthouse acordadas.

**Fuera de alcance:** migraciones MySQL, endpoints nuevos, staging HTTPS, copy MCP ampliado, oleada 3.4 salvo tiempo disponible.

---

## 0. Multi-tenancy y límites de datos

### 0.1 Modelo de tenancy vigente (sin cambios)

| Capa | Aislamiento | Fuente |
|------|-------------|--------|
| **Datos financieros** | Cada registro pertenece a un `idUser`; API filtra por JWT (`helpers/tenant.js`) | Specs 001–003 |
| **Sesión web** | JWT en `localStorage`; `idUser` persistido al login | `context/useAuth.jsx` |
| **Preferencias de dashboard** | Backend por usuario (`GET/PATCH /v1/users/preferences`) | Spec 002 |
| **Preferencias de UI Fase 3** | `localStorage` en navegador, **namespaced por `idUser`** (ver §2) | Spec 004 |

**RF cubiertos:** RNF-1 (sin alterar tenancy de dominio)

**Principio constitucional 3:** la UI no implementa reglas financieras; solo consume APIs ya scoped por tenant.

### 0.2 Implicación para Fase 3

En un navegador compartido, dos usuarios distintos no deben heredar tema ni estado de onboarding del otro. Las claves de `localStorage` de Fase 3 **incluyen `idUser`** aunque la spec cite nombres lógicos (`ft.themePreference`, `ft.aiConnections.onboardingDismissed`). Ver §2.1.

---

## 1. Estructura de módulos

### 1.1 Vista general del monorepo (delta Fase 3)

```
Control-de-gastos/
├── specs/004-finance-tracking-ui-ux/
│   ├── spec.md
│   ├── plan.md                         # Este documento
│   └── tasks.md                        # Pendiente
├── back/                               # Sin cambios de esquema ni rutas (Fase 3)
│   └── (servicios existentes — consumo desde front sin modificar contratos)
└── front/src/
    ├── design-system/
    │   ├── tokens.json                 # ★ Design tokens (RF-1)
    │   ├── tokens.ts                   # ★ Tipado + export (RF-1, principio 6)
    │   └── motion.css                  # ★ Utilidades reduced-motion (RF-1)
    ├── types/
    │   ├── theme.ts                    # ★ ThemePreference, ResolvedTheme (RF-1, RF-8)
    │   ├── uiPreferences.ts            # ★ Contrato store local (RF-4, RF-8)
    │   ├── navigation.ts               # ★ NavItem, NavSection (RF-2)
    │   ├── dashboard.ts                # ★ View models presentación Dashboard (RF-3)
    │   ├── emptyState.ts               # ★ EmptyStateProps (RF-9)
    │   └── index.ts                    # Re-export
    ├── storage/
    │   ├── uiPreferences.ts            # ★ get/set namespaced por idUser (RF-4, RF-8)
    │   └── uiPreferences.test.ts
    ├── theme/
    │   ├── ThemeProvider.tsx           # ★ class dark + system listener (RF-1)
    │   ├── useTheme.ts                 # ★ Hook resolución tema (RF-1, RF-8)
    │   └── useTheme.test.ts
    ├── config/
    │   └── navigation.ts               # ★ Ítems nav + permisos Admin (RF-2)
    ├── hooks/
    │   ├── useNavigation.ts            # ★ Ítems visibles según rol/ruta (RF-2)
    │   ├── useAiConnectionsOnboarding.ts # ★ Checklist inline (RF-4)
    │   ├── useMovements.js             # Existente — sin lógica nueva (RF-3, RF-5)
    │   ├── useMcpConnections.ts        # Existente — sin lógica nueva (RF-4)
    │   └── useDashboardPreferences.js  # Existente — API tenant (RF-3, RF-8)
    ├── services/
    │   └── (existentes)                # Sin cambios de contrato HTTP (RNF-1)
    ├── components/
    │   ├── shell/
    │   │   ├── AppShell.tsx            # ★ Layout autenticado (RF-1, RF-2)
    │   │   ├── Sidebar.tsx             # ★ Desktop nav (RF-2)
    │   │   ├── MobileBottomBar.tsx     # ★ Mobile nav ≤768px (RF-2)
    │   │   ├── MobileTopBar.tsx        # ★ Header mobile (RF-2)
    │   │   └── NavItem.tsx             # ★ Link accesible + active (RF-2, RF-10)
    │   ├── ui/
    │   │   ├── Button.tsx              # ★ 44×44 min touch (RF-5, RF-10)
    │   │   ├── Card.tsx                # ★ Superficie tokenizada (RF-1)
    │   │   ├── EmptyState.tsx          # ★ Texto + CTA (RF-9)
    │   │   ├── ErrorState.tsx          # ★ Mensaje + reintentar (RF-9)
    │   │   ├── LoadingSkeleton.tsx     # ★ Skeleton genérico (RF-9)
    │   │   └── Tabs.tsx                # ★ ARIA tabs (RF-4, RF-10)
    │   ├── dashboard/
    │   │   ├── MonthlySummary.tsx      # ★ Métricas mes (RF-3)
    │   │   ├── RecentMovements.tsx     # ★ Lista reciente (RF-3)
    │   │   ├── ExpenseCategoryChart.tsx# ★ Recharts/Apex themed (RF-3)
    │   │   └── DashboardEmpty.tsx      # ★ CTA primer gasto (RF-3, RF-9)
    │   ├── movements/
    │   │   ├── MovementFilters.tsx     # ★ Oleada 3.2 (RF-5)
    │   │   ├── MovementList.tsx        # ★ Cards mobile / tabla desktop (RF-5)
    │   │   └── MovementForm.tsx        # ★ Modal form unificado (RF-5)
    │   ├── savings/                    # ★ Oleada 3.3 (RF-6)
    │   ├── budgets/                    # ★ Oleada 3.3 (RF-7)
    │   ├── account/
    │   │   └── ThemePreferenceField.tsx# ★ Toggle claro/oscuro/sistema (RF-8)
    │   └── ai-connections/
    │       └── OnboardingChecklist.tsx # ★ Checklist inline (RF-4)
    ├── pages/
    │   ├── Dashboard.tsx               # ★ Migración desde .jsx (RF-3)
    │   ├── AiConnections.tsx           # ★ Extender (RF-4)
    │   ├── AiConnectionSuccess.tsx     # ★ Alinear visual (RF-4)
    │   ├── Expenses.tsx                # ★ Oleada 3.2 (RF-5)
    │   ├── DashIncomes.tsx → Income.tsx# ★ Renombrar/unificar patrón (RF-5)
    │   ├── Savings.tsx                 # ★ Oleada 3.3 (RF-6)
    │   ├── Budgets.tsx                 # ★ Oleada 3.3 (RF-7)
    │   └── Account.tsx                 # ★ Oleada 3.3 + tema (RF-8)
    ├── partials/
    │   └── Icons.tsx                   # ★ Unificar estilo con tokens (RF-1)
    ├── test/
    │   ├── setup.ts                    # jest-dom, axe config
    │   ├── a11y/                       # ★ Tests axe por ruta (RF-10)
    │   └── fixtures/
    │       └── lighthouse-dataset.md   # ★ Dataset referencia RNF-2
    └── App.jsx                         # ThemeProvider + rutas (RF-1)
```

**RF cubiertos por capa:**

| Capa | RF |
|------|-----|
| `design-system/` | RF-1 |
| `theme/`, `storage/` | RF-1, RF-4, RF-8 |
| `components/shell/` | RF-1, RF-2, RF-9, RF-10 |
| `components/ui/` | RF-1, RF-5, RF-9, RF-10 |
| `components/dashboard/` | RF-3, RF-9 |
| `components/movements/` | RF-5, RF-9 |
| `components/savings/`, `budgets/`, `account/` | RF-6, RF-7, RF-8 |
| `components/ai-connections/` | RF-4, RF-9 |
| `pages/*` | RF-3–RF-8 (por oleada) |
| `test/a11y/` | RF-10, RNF-7 |

**Constitución:** principio 3 (hooks/storage para estado UI; pages solo orquestan), principio 6 (`.tsx` + `types/`), principio 1 (solo `vitest-axe` como dependencia nueva).

---

### 1.2 Frontend — módulos por responsabilidad

| Módulo | Ubicación | Responsabilidad | RF | Oleada |
|--------|-----------|-----------------|-----|--------|
| **Design tokens** | `design-system/tokens.json` | Paleta, tipografía, espaciado, radios; fuente única RF-1 | RF-1 | 3.1 |
| **Theme engine** | `theme/ThemeProvider.tsx`, `useTheme.ts` | `class` en `<html>`; resolver `light`/`dark`/`system` | RF-1, RF-8 | 3.1 infra; 3.3 toggle UI |
| **UI preferences store** | `storage/uiPreferences.ts` | Persistencia namespaced; no borrar en logout selectivo | RF-4, RF-8 | 3.1 / 3.3 |
| **Navigation config** | `config/navigation.ts`, `useNavigation.ts` | Ítems, rutas, visibilidad Admin, active state | RF-2 | 3.1 |
| **App shell** | `components/shell/*` | Layout autenticado, padding safe-area, nav dual | RF-1, RF-2, RF-9 | 3.1 |
| **Presentation primitives** | `components/ui/*` | Card, Button, Empty, Error, Skeleton, Tabs | RF-1, RF-5, RF-9, RF-10 | 3.1 base; 3.2 extiende |
| **Dashboard VM** | `hooks/useMovements` + `types/dashboard.ts` | Mapear respuesta API → vista; sin recalcular montos | RF-3, RNF-1 | 3.1 |
| **Onboarding MCP** | `useAiConnectionsOnboarding`, `OnboardingChecklist` | Checklist inline 3 pasos; dismiss/show again | RF-4 | 3.1 |
| **Movements UI** | `components/movements/*` | Patrón unificado Income/Expense | RF-5 | 3.2 |
| **Savings/Budgets/Account** | `pages/*` + componentes | Tokens + estados vacío + tema toggle | RF-6, RF-7, RF-8 | 3.3 |

**Backend:** sin módulos nuevos. Consumo exclusivo de endpoints existentes (`movements`, `savings`, `budgets`, `users`, `mcp/*`).

---

### 1.3 Dependencia nueva (RNF-6)

| Paquete | Versión objetivo | Uso |
|---------|------------------|-----|
| `vitest-axe` | `^0.1.x` (o última compatible Vitest 2) | RF-10: `expect(results).toHaveNoViolations()` filtrado critical/serious |

**Alternativa descartada:** `@axe-core/playwright` — requiere E2E browser en CI; mayor costo de infra para Fase 3.

---

## 2. Modelo de datos JSON

Fase 3 **no** introduce tablas MySQL. Los JSON siguientes son contratos de **presentación** y **persistencia local** (multi-tenant por `idUser`).

### 2.1 Claves `localStorage` (namespaced)

| Clave lógica | Clave física | Scope |
|--------------|--------------|-------|
| `ft.themePreference` | `ft:{idUser}:themePreference` | Por tenant (navegador) |
| `ft.aiConnections.onboardingDismissed` | `ft:{idUser}:aiConnections.onboardingDismissed` | Por tenant (navegador) |

**Claves de sesión** (`token`, `username`, `idUser`, etc.) siguen sin namespace; al logout selectivo **no** se eliminan las claves `ft:{idUser}:*`.

**RF:** RF-4, RF-8 · **RNF:** RNF-6 (sin migraciones)

---

### 2.2 `UiPreferences` — persistencia local por tenant

```json
{
  "schemaVersion": 1,
  "userId": 42,
  "themePreference": "system",
  "aiConnections": {
    "onboardingDismissed": false,
    "onboardingDismissedAt": null
  }
}
```

| Campo | Tipo | Valores | RF |
|-------|------|---------|-----|
| `schemaVersion` | `number` | `1` | — |
| `userId` | `number` | Debe coincidir con segmento de clave | Multi-tenant |
| `themePreference` | `string` | `"light"` \| `"dark"` \| `"system"` | RF-1, RF-8 |
| `aiConnections.onboardingDismissed` | `boolean` | `true` tras completar o descartar checklist | RF-4 |
| `aiConnections.onboardingDismissedAt` | `string \| null` | ISO-8601 opcional (auditoría local) | RF-4 |

**Ejemplo usuario 42, checklist activo, tema sistema:**

```json
{
  "schemaVersion": 1,
  "userId": 42,
  "themePreference": "system",
  "aiConnections": {
    "onboardingDismissed": false,
    "onboardingDismissedAt": null
  }
}
```

**Ejemplo usuario 99, onboarding cerrado, tema oscuro:**

```json
{
  "schemaVersion": 1,
  "userId": 99,
  "themePreference": "dark",
  "aiConnections": {
    "onboardingDismissed": true,
    "onboardingDismissedAt": "2026-08-29T23:15:00.000Z"
  }
}
```

**Nota:** cada preferencia puede almacenarse en claves separadas (implementación) siempre que respete el contrato lógico anterior.

---

### 2.3 `design-system/tokens.json` — design tokens (global, no por tenant)

```json
{
  "schemaVersion": 1,
  "color": {
    "primary": { "light": "#0f766e", "dark": "#14b8a6" },
    "surface": { "light": "#ffffff", "dark": "#0f172a" },
    "surfaceMuted": { "light": "#f8fafc", "dark": "#1e293b" },
    "text": { "light": "#0f172a", "dark": "#f8fafc" },
    "textMuted": { "light": "#64748b", "dark": "#94a3b8" },
    "border": { "light": "#e2e8f0", "dark": "#334155" },
    "success": { "light": "#16a34a", "dark": "#22c55e" },
    "warning": { "light": "#d97706", "dark": "#fbbf24" },
    "danger": { "light": "#dc2626", "dark": "#f87171" }
  },
  "font": {
    "sans": "ui-sans-serif, system-ui, sans-serif",
    "size": { "xs": "0.75rem", "sm": "0.875rem", "base": "1rem", "lg": "1.125rem", "xl": "1.25rem", "2xl": "1.5rem", "3xl": "1.875rem" },
    "weight": { "normal": "400", "medium": "500", "semibold": "600", "bold": "700" }
  },
  "spacing": { "1": "0.25rem", "2": "0.5rem", "3": "0.75rem", "4": "1rem", "6": "1.5rem", "8": "2rem" },
  "radius": { "md": "0.5rem", "lg": "0.75rem", "xl": "1rem", "2xl": "1rem" },
  "touchTargetMinPx": 44,
  "chart": {
    "palette": ["#0f766e", "#6366f1", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"],
    "paletteDark": ["#14b8a6", "#818cf8", "#fbbf24", "#f87171", "#a78bfa", "#22d3ee"]
  }
}
```

**RF:** RF-1, RF-3 (gráficos), RF-6 (legibilidad), RF-7 (barras presupuesto)

---

### 2.4 `navigation.config.json` — ítems de navegación (estático)

```json
{
  "schemaVersion": 1,
  "items": [
    { "id": "dashboard", "path": "/dashboard", "label": "Inicio", "icon": "HomeIcon", "roles": ["*"], "bottomBar": true, "order": 1 },
    { "id": "income", "path": "/income", "label": "Ingresos", "icon": "IncomesIcon", "roles": ["*"], "bottomBar": true, "order": 2 },
    { "id": "expense", "path": "/expense", "label": "Egresos", "icon": "ExpensesIcon", "roles": ["*"], "bottomBar": true, "order": 3 },
    { "id": "budgets", "path": "/budgets", "label": "Presupuesto", "icon": "BudgetsIcon", "roles": ["*"], "bottomBar": true, "order": 4 },
    { "id": "savings", "path": "/savings", "label": "Ahorros", "icon": "SavingsIcon", "roles": ["*"], "bottomBar": true, "order": 5 },
    { "id": "ai-connections", "path": "/ai-connections", "label": "Conexiones IA", "icon": "ConfigAccountIcon", "roles": ["*"], "bottomBar": true, "order": 6 },
    { "id": "account", "path": "/account", "label": "Cuenta", "icon": "UserIcon", "roles": ["*"], "bottomBar": true, "order": 7 },
    { "id": "users", "path": "/users", "label": "Usuarios", "icon": "UsersIcon", "roles": ["Admin"], "bottomBar": false, "order": 8 },
    { "id": "config", "path": "/config", "label": "Configuración", "icon": "ConfigAccountIcon", "roles": ["Admin"], "bottomBar": false, "order": 9 }
  ]
}
```

`roles: ["*"]` = cualquier usuario autenticado. `useNavigation` filtra por `user.rol` y permisos existentes (`ProtectedRoute`).

**RF:** RF-2

---

### 2.5 `OnboardingChecklistState` — estado UI (memoria + derivado de §2.2)

```json
{
  "visible": true,
  "steps": [
    { "id": "choose-method", "label": "Elegí OAuth o token de acceso", "completed": false },
    { "id": "complete-connection", "label": "Completá la conexión en esta pantalla", "completed": false },
    { "id": "test-client", "label": "Probá una consulta en tu cliente (ej. Cursor)", "completed": false }
  ],
  "currentStepIndex": 0
}
```

Completado de pasos se infiere de estado existente (`useMcpConnections`: hay OAuth o PAT activo). No se persiste en backend.

**RF:** RF-4

---

### 2.6 `DashboardViewModel` — vista derivada de API (no persistida)

Contrato TypeScript en `types/dashboard.ts`; ejemplo JSON tras mapeo en hook (datos reales vienen de `useLastMovements`, `useMonthlyStats`, APIs existentes):

```json
{
  "tenantId": 42,
  "period": { "month": 8, "year": 2026, "label": "Agosto 2026" },
  "summary": {
    "incomeTotalArs": 450000.0,
    "expenseTotalArs": 320000.0,
    "balanceArs": 130000.0,
    "incomeDeltaPercent": 12.5,
    "expenseDeltaPercent": -3.2,
    "conversionWarning": ""
  },
  "recentMovements": {
    "incomes": [
      { "id": 101, "detail": "Sueldo", "date": "2026-08-28", "amount": 400000, "currencyCode": "ARS", "wayToPay": "Transferencia" }
    ],
    "expenses": [
      { "id": 202, "detail": "Supermercado", "date": "2026-08-27", "amount": 45000, "currencyCode": "ARS", "wayToPay": "Débito", "status": "paid" }
    ]
  },
  "expensesByCategory": [
    { "categoryName": "Alimentación", "amountArs": 120000, "percent": 37.5 }
  ],
  "isEmpty": false,
  "emptyState": null
}
```

Cuando `isEmpty: true`:

```json
{
  "tenantId": 42,
  "period": { "month": 8, "year": 2026, "label": "Agosto 2026" },
  "summary": { "incomeTotalArs": 0, "expenseTotalArs": 0, "balanceArs": 0, "incomeDeltaPercent": 0, "expenseDeltaPercent": 0, "conversionWarning": "" },
  "recentMovements": { "incomes": [], "expenses": [] },
  "expensesByCategory": [],
  "isEmpty": true,
  "emptyState": {
    "title": "Todavía no hay movimientos este mes",
    "description": "Registrá tu primer gasto o ingreso para ver tu resumen acá.",
    "primaryAction": { "label": "Registrar gasto", "path": "/expense" }
  }
}
```

**RF:** RF-3, RF-9 · **Multi-tenant:** `tenantId` = `idUser` del JWT; datos cargados solo vía API autenticada.

---

### 2.7 Preferencias de dashboard (backend, por tenant — sin cambios)

Ya existente en API; la UI de Cuenta (3.3) solo rediseña el formulario:

```json
{
  "showSavingsTotalOnDashboard": true
}
```

**RF:** RF-8 · **Fuente:** `GET/PATCH /v1/users/preferences` (spec 002)

---

## 3. Decisiones técnicas (DT)

### DT-01 — Namespace `localStorage` por `idUser`

| | |
|--|--|
| **Decisión** | Claves físicas `ft:{idUser}:themePreference` y `ft:{idUser}:aiConnections.onboardingDismissed`. |
| **Justificación** | Multi-tenant en navegador compartido; evita mezclar onboarding/tema entre cuentas. |
| **Alternativa descartada** | Claves globales `ft.themePreference` — más simple pero rompe aislamiento en equipos compartidos. |
| **RF** | RF-4, RF-8 |

---

### DT-02 — Tema: `class` en `<html>` + toggle en Cuenta

| | |
|--|--|
| **Decisión** | `tailwind.config.js`: `darkMode: 'class'`. `ThemeProvider` aplica `dark` según preferencia resuelta. Toggle UI en Account (3.3); default `system` hasta entonces. |
| **Justificación** | Control explícito del usuario (spec); compatible con gráficos Apex/Recharts themed. |
| **Alternativa descartada** | Solo `media` (`prefers-color-scheme`) — no permite toggle manual en Cuenta. |
| **RF** | RF-1, RF-8, HU-6 |

---

### DT-03 — Shell completo en 3.1; contenido por oleada

| | |
|--|--|
| **Decisión** | Rediseñar nav/layout completo en 3.1; páginas no entregadas mantienen contenido legacy dentro del shell nuevo. |
| **Justificación** | Decisión producto (opción A); primera impresión coherente en todas las rutas. |
| **Alternativa descartada** | Bottom bar mínima solo Dashboard + IA — menos enlaces pero incoherente con RF-2 acordado. |
| **RF** | RF-1, RF-2 |

---

### DT-04 — Design tokens en JSON + Tailwind extend

| | |
|--|--|
| **Decisión** | `tokens.json` como fuente; script o import en `tailwind.config.js` `theme.extend` para colores/radios. |
| **Justificación** | Un solo lugar para RF-1; oleadas 3.2/3.3 consumen mismos tokens. |
| **Alternativa descartada** | Solo clases Tailwind ad hoc por página — deriva visual entre oleadas. |
| **RF** | RF-1, RF-6, RF-7 |

---

### DT-05 — Checklist inline (no tour modal)

| | |
|--|--|
| **Decisión** | Componente `OnboardingChecklist` embebido arriba de tabs en `AiConnections`. |
| **Justificación** | Decisión producto; menor fricción que overlay modal en mobile. |
| **Alternativa descartada** | Tour modal tipo driver.js — nueva dependencia y peor A11y en mobile. |
| **RF** | RF-4 |

---

### DT-06 — Logout selectivo de `localStorage`

| | |
|--|--|
| **Decisión** | Extraer `clearSessionStorage()` que borra solo `token`, `username`, `rol`, `permissions`; **preserva** `ft:{idUser}:*`. Aplicar en `Sign.jsx` y `useAuth` en lugar de `localStorage.clear()`. |
| **Justificación** | Spec caso límite; evita perder onboarding/tema al re-login. |
| **Alternativa descartada** | Mantener `localStorage.clear()` — contradice RF-4/RF-8. |
| **RF** | RF-4, RF-8 |

---

### DT-07 — Gráficos: mantener Apex/Recharts; theming por tokens

| | |
|--|--|
| **Decisión** | Reutilizar librerías actuales; colores desde `tokens.chart.palette` / `paletteDark`. |
| **Justificación** | Sin dependencia nueva (constitución); RNF-2 evita bundle extra. |
| **Alternativa descartada** | Migrar a otra librería de charts — scope y riesgo innecesarios. |
| **RF** | RF-3, RNF-2 |

---

### DT-08 — Income/Expense: patrón compartido `MovementPageTemplate`

| | |
|--|--|
| **Decisión** | Componente layout común + `MovementForm` + `MovementList`; páginas solo pasan `movementType: 'income' \| 'expense'`. |
| **Justificación** | RF-5 exige unificación; DRY sin duplicar hooks (`useMovements`). |
| **Alternativa descartada** | Dos implementaciones paralelas estilizadas — incumple RF-5. |
| **RF** | RF-5 |

---

### DT-09 — Bottom bar: 7 ítems + overflow en mobile angosto

| | |
|--|--|
| **Decisión** | 7 ítems en bottom bar (spec RF-2); en 320px usar iconos con `aria-label` y labels cortos; scroll horizontal **prohibido** — priorizar icon-only con tooltip nativo vía `aria-label`. |
| **Justificación** | Cumplir RF-2 sin scroll horizontal (RNF-3). |
| **Alternativa descartada** | Menú «Más» con subítems — añade tap extra en flujos frecuentes. |
| **RF** | RF-2, RNF-3 |

---

### DT-10 — Lighthouse: dataset de referencia documentado

| | |
|--|--|
| **Decisión** | Usuario de prueba con ≥20 movimientos del mes, 3 categorías de gasto, 1 wallet, preferencia dashboard off. Documento `test/fixtures/lighthouse-dataset.md`. |
| **Justificación** | Reproducibilidad RNF-2; medición solo cierre 3.1 y regresión 3.3. |
| **Alternativa descartada** | Medir con cuenta vacía — LCP no representativo de producción. |
| **RF** | RNF-2 |

---

## 4. Estrategia de tests

### 4.1 Pirámide por oleada

```
                    ┌─────────────────────┐
                    │ Checklist manual    │  RF-10 (AA gap)
                    │ A11y + zoom 200%    │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Lighthouse manual   │  RNF-2 (3.1, 3.3)
                    │ build + preview     │
                    └──────────┬──────────┘
                               │
         ┌─────────────────────▼─────────────────────┐
         │ vitest-axe en componentes/páginas alcance │  RF-10
         └─────────────────────┬─────────────────────┘
                               │
    ┌──────────────────────────▼──────────────────────────┐
    │ Vitest + Testing Library (hooks, storage, nav)      │  RF-2–RF-9
    └──────────────────────────┬──────────────────────────┘
                               │
    ┌──────────────────────────▼──────────────────────────┐
    │ Suite existente (services, MCP, movements) en verde │  RNF-1, RNF-7
    └─────────────────────────────────────────────────────┘
```

---

### 4.2 Tests automatizados (CI)

| Archivo / suite | Qué valida | RF | Oleada |
|-----------------|------------|-----|--------|
| `storage/uiPreferences.test.ts` | Namespace por `idUser`; lectura/escritura; no mezcla tenants | RF-4, RF-8 | 3.1 |
| `theme/useTheme.test.ts` | Resuelve `system`/`light`/`dark`; aplica class | RF-1, RF-8 | 3.1 |
| `hooks/useAiConnectionsOnboarding.test.ts` | Checklist visible/oculto; dismiss; show again | RF-4 | 3.1 |
| `hooks/useNavigation.test.ts` | Filtra Admin; active path; bottom bar items | RF-2 | 3.1 |
| `pages/Dashboard.test.tsx` | Empty state; summary render; sin violaciones axe serious+ | RF-3, RF-9, RF-10 | 3.1 |
| `pages/AiConnections.test.tsx` | Checklist + tabs; axe (extender existente) | RF-4, RF-10 | 3.1 |
| `components/shell/MobileBottomBar.test.tsx` | 7 links; aria-current; touch targets | RF-2, RF-10 | 3.1 |
| `pages/Income.test.tsx`, `Expenses.test.tsx` | Patrón unificado; errores visibles | RF-5, RF-9, RF-10 | 3.2 |
| `pages/Savings.test.tsx`, `Budgets.test.tsx`, `Account.test.tsx` | Empty states; theme toggle; budget bar a11y | RF-6–RF-8, RF-10 | 3.3 |

**Regla axe (RF-10):** `expect(results).toHaveNoViolations()` configurado para ignorar `minor`/`moderate` en CI si bloquean ruido conocido; **0 `critical` y 0 `serious`**.

**Comando:** `cd front && pnpm test` (incluye axe tras añadir `vitest-axe`).

---

### 4.3 Checklist manual A11y (plantilla por oleada)

Documento: `specs/004-finance-tracking-ui-ux/a11y-checklist.md` *(crear al cerrar 3.1)*.

| # | Ítem | RF |
|---|------|-----|
| 1 | Navegación shell completa solo con teclado (Tab, Enter, foco visible) | RF-2, RF-10 |
| 2 | Lector de pantalla anuncia ítem activo en nav (`aria-current="page"`) | RF-2, RF-10 |
| 3 | Checklist Conexiones IA: pasos anunciados en orden | RF-4, RF-10 |
| 4 | Dashboard: resumen legible con VoiceOver/TalkBack | RF-3, RF-10 |
| 5 | Formulario Income o Expense a zoom 200% sin pérdida de funcionalidad | RF-5, RF-10 |
| 6 | Toggle tema en Cuenta: tres opciones alcanzables por teclado | RF-8, RF-10 |
| 7 | Gráfico Dashboard: no depende solo del color (leyenda/texto) | RF-3, RF-10 |
| 8 | Barra presupuesto: progreso con texto además de color | RF-7, RF-10 |
| 9 | `prefers-reduced-motion`: sin bounce en nav | RF-1 |
| 10 | Contraste manual en texto muted sobre surface (light + dark) | RF-1, RF-10 |

> **Nota:** contraste de **botones** y **espaciado** → [visual-qa-checklist.md](./visual-qa-checklist.md) (RF-11, oleada 3.5).

---

### 4.6 QA visual: contraste y espaciado (RF-11)

Documento: `specs/004-finance-tracking-ui-ux/visual-qa-checklist.md`.

| Paso | Acción |
|------|--------|
| 1 | Inventariar variantes de botón por pantalla (tabla en checklist) |
| 2 | Medir contraste **en browser** (light + dark) con DevTools o WebAIM |
| 3 | Auditar espaciado: solo tokens `spacing.2`–`spacing.8`; marcar arbitrarios legacy |
| 4 | Capturar evidencia por ítem; no marcar `[x]` sin ratio anotado |
| 5 | Remediar: migrar `ButtonsTable`/estilos inline → `components/ui/Button` |

**Pantallas prioritarias** (fallos reportados 2026-08-30):

| Pantalla | Problemas observados | Remediación 3.5 |
|----------|---------------------|-----------------|
| Conexiones IA | OAuth/Token: Pico.css forzaba `width:100%` y `--primary` azul | `pico-button-reset.css` + Tabs segment control |
| Dashboard | `NotificationSettings` azul legacy; badges bajo contraste | `NotificationSettings.tsx`, `ButtonsTable` pills |
| Global | Pico.css en todos los `<button>` dentro de la app | Clase `.ft-app` en `AppShell` |

**Variantes de botón permitidas (post-3.5):**

| Variante | Clases / componente | Uso |
|----------|---------------------|-----|
| Primary | `ui/Button` `variant="primary"` | Acción principal de la vista |
| Secondary | `ui/Button` `variant="secondary"` | Acción alternativa o cancelar |
| Ghost | `ui/Button` `variant="ghost"` | Acciones terciarias en toolbars |
| Destructive | `ui/Button` + clase documentada `bg-ft-danger text-white` | Eliminar / revocar |

Cualquier otra variante requiere entrada en inventario del checklist y contraste medido.

**RF:** RF-11 · **Oleada:** 3.5 (bloqueante cierre Fase 3)

---

### 4.4 Lighthouse (RNF-2)

| Momento | Acción |
|---------|--------|
| Cierre **3.1** | `pnpm build && pnpm preview` → Lighthouse mobile en `/dashboard` autenticado |
| Cierre **3.3** | Misma medición (regresión) |
| **No medir** | En 3.2 ni builds de desarrollo |

**Umbrales:** Performance ≥ 80, LCP < 2.5 s.

**RF:** RNF-2

---

### 4.5 Regresión y constitución (RNF-1, RNF-7)

- Antes de cada merge de oleada: `pnpm test` en `front/` y `back/` en verde.
- No modificar aserciones de lógica de negocio salvo cambio de contrato (fuera de alcance).
- Tests de `mcpConnections`, `useMcpConnections`, `authRedirect` deben seguir pasando tras tocar shell (RF-4).

---

## 5. Oleadas — entregables técnicos y RF

### 5.1 Oleada 3.1

| Entregable | Módulos | RF |
|------------|---------|-----|
| Design tokens + ThemeProvider | `design-system/`, `theme/` | RF-1 |
| Shell + nav completa | `components/shell/`, `config/navigation.ts` | RF-1, RF-2 |
| Dashboard rediseñado | `pages/Dashboard.tsx`, `components/dashboard/` | RF-3 |
| Conexiones IA + checklist + success | `AiConnections`, `OnboardingChecklist`, `AiConnectionSuccess` | RF-4 |
| Estados carga/vacío/error | `components/ui/EmptyState`, `ErrorState`, skeletons | RF-9 |
| axe CI + checklist manual + Lighthouse | `test/a11y/`, `a11y-checklist.md` | RF-10, RNF-2 |
| Logout selectivo | `storage/`, `Sign.jsx`, `useAuth` | RF-4, RF-8 (prep) |

---

### 5.2 Oleada 3.2

| Entregable | Módulos | RF |
|------------|---------|-----|
| `MovementPageTemplate` + formulario unificado | `components/movements/`, `Income.tsx`, `Expenses.tsx` | RF-5 |
| Touch 44px, errores por campo | `MovementForm`, `Button` | RF-5, RF-9 |
| axe + checklist para Income/Expense | tests | RF-10 |

---

### 5.3 Oleada 3.3

| Entregable | Módulos | RF |
|------------|---------|-----|
| Savings rediseñado | `pages/Savings.tsx`, `components/savings/` | RF-6 |
| Budgets + barra progreso accesible | `pages/Budgets.tsx`, `components/budgets/` | RF-7 |
| Cuenta + toggle tema + prefs dashboard | `pages/Account.tsx`, `ThemePreferenceField` | RF-8 |
| Regresión Lighthouse Dashboard | manual | RNF-2 |
| axe + checklist 3.3 | tests | RF-10 |

---

### 5.4 Oleada 3.5 *(bloqueante cierre Fase 3)*

| Entregable | Módulos | RF |
|------------|---------|-----|
| Auditoría contraste botones (light + dark) | todas las rutas 3.1–3.3 | RF-11 |
| Migración botones legacy → `ui/Button` | `AiConnections`, `Dashboard`, `ButtonsTable` usos restantes | RF-11, RF-1 |
| Normalización espaciado (tokens) | Dashboard, Conexiones IA, Income/Expense | RF-11, RF-1 |
| Checklist visual ejecutado con evidencia | `visual-qa-checklist.md` | RF-11 |
| Regresión axe + tests tras remediación | `front/` tests | RF-10, RNF-7 |

---

### 5.5 Oleada 3.4 *(opcional)*

| Entregable | Módulos | RF |
|------------|---------|-----|
| Home, Sign-in, Sign-up, Forgot password | `pages/Home`, `Sign`, etc. | RF-1 (solo coherencia visual) |

---

## 6. Matriz de cobertura RF / RNF

| ID | Cubierto en plan por |
|----|----------------------|
| **RF-1** | §1.1 `design-system/`, `theme/`, DT-02, DT-04, §5.1 |
| **RF-2** | §1.1 `shell/`, `config/navigation.ts`, DT-03, DT-09, §5.1 |
| **RF-3** | §2.6 `DashboardViewModel`, `components/dashboard/`, DT-07, §5.1 |
| **RF-4** | §2.2, §2.5, `OnboardingChecklist`, DT-05, DT-06, §5.1 |
| **RF-5** | DT-08, `components/movements/`, §5.2 |
| **RF-6** | §2.3 tokens, `components/savings/`, §5.3 |
| **RF-7** | `components/budgets/`, checklist §4.3 ítem 8, §5.3 |
| **RF-8** | §2.2, §2.7, `ThemePreferenceField`, DT-02, §5.3 |
| **RF-9** | `components/ui/EmptyState`, `ErrorState`, `LoadingSkeleton`, §2.6 `emptyState`, §4.2 |
| **RF-10** | §4.2 axe, §4.3 checklist, DT-01, §1.3 `vitest-axe` |
| **RF-11** | §4.6 visual QA, `visual-qa-checklist.md`, §5.4 |
| **RNF-1** | §0.1 sin cambios API; §4.5 regresión |
| **RNF-2** | DT-10, §4.4 Lighthouse |
| **RNF-3** | DT-09, tokens `touchTargetMinPx` |
| **RNF-4** | Mensajes ES en componentes UI (convención existente) |
| **RNF-5** | Sin cambios stack |
| **RNF-6** | §1.3, DT-04, §1.1 `.tsx` |
| **RNF-7** | §4 pirámide completa |

---

## 7. Conformidad constitucional

| Principio | Cómo se cumple en este plan |
|-----------|----------------------------|
| **1. Stack fijo** | Solo `vitest-axe`; sin UI kit externo (shadcn, MUI, etc.) |
| **2. Spec primero** | Plan deriva de spec 004 activa; sin cambios API doc |
| **3. Lógica separada** | `storage/`, `theme/`, hooks UI separados de pages; servicios HTTP intactos |
| **4. Tests** | §4: axe + unit + regresión back/front |
| **5. Migraciones** | Ninguna; prefs UI en `localStorage` |
| **6. Tipado** | `types/theme.ts`, `uiPreferences.ts`, `navigation.ts`, `dashboard.ts`; pages en `.tsx` |

---

## 8. Riesgos y mitigaciones

| Riesgo | Mitigación | RF |
|--------|------------|-----|
| 7 ítems en bottom bar apretados en 320px | Icon + `aria-label`; DT-09 | RF-2 |
| Lighthouse < 80 por charts | Lazy load charts; DT-07 palette ligera | RNF-2 |
| `localStorage.clear()` residual | DT-06 logout selectivo | RF-4 |
| Convivencia shell nuevo + página legacy | DT-03; contenido legacy aceptado hasta oleada | RF-1 |
| axe no cubre todo WCAG AA | Checklist manual §4.3 | RF-10 |
| axe no detecta contraste de botones custom ni espaciado | Checklist visual §4.6 + RF-11 | RF-11 |

---

## 9. Documentos relacionados

| Documento | Acción |
|-----------|--------|
| [tasks.md](./tasks.md) | Creado — tareas T-00…T-73 por oleada |
| [a11y-checklist.md](./a11y-checklist.md) | Crear al iniciar QA 3.1 |
| [spec.md](./spec.md) | Referencia de RF; actualizar tabla `plan.md` → `ACTIVA` |
| `back/API_DOCUMENTATION.md` | Sin cambios previstos |

---

## 10. Cierre

Este plan cubre **RF-1 a RF-10** y **RNF-1 a RNF-7** de la spec 004 mediante cambios acotados al frontend, persistencia UI local multi-tenant por `idUser`, y verificación axe + manual + Lighthouse en los momentos acordados. La implementación comienza por **oleada 3.1** según [tasks.md](./tasks.md).
