# Tareas — Spec 004 Fase 3 (UI, UX y accesibilidad)

> **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md) · **Issue:** [#8](https://github.com/Frangia22/Control-de-gastos/issues/8)
>
> Tareas de **20–30 min** en orden de dependencia. Marcar `[x]` al completar.

---

## Pre-requisitos

- [x] **T-00** Verificar baseline antes de Fase 3
  - **RF:** RNF-1, RNF-7
  - **Hecho cuando:** `cd back && pnpm test` y `cd front && pnpm test` pasan en verde; Fases 0–2 operativas.

---

## Oleada 3.1 — Fundación (tokens, tema, storage)

### Bloque A — Dependencias y tipos

- [x] **T-01** Instalar `vitest-axe` y configurar en `front` (setup de tests)
  - **RF:** RF-10, RNF-6
  - **Depende de:** T-00
  - **Hecho cuando:** `pnpm add -D vitest-axe` en `front/`; `test/setup.ts` importa matchers axe; un test smoke `expect(true).toBe(true)` pasa con `pnpm test`.

- [x] **T-02** Crear tipos `theme.ts`, `uiPreferences.ts`, `navigation.ts`, `emptyState.ts` en `front/src/types/`
  - **RF:** RF-1, RF-2, RF-4, RF-8, RF-9, RNF-6
  - **Depende de:** T-01
  - **Hecho cuando:** interfaces exportadas y re-exportadas en `types/index.ts`; TypeScript compila sin error en `front/`.

- [x] **T-03** Crear `types/dashboard.ts` con `DashboardViewModel` y tipos de resumen/movimientos
  - **RF:** RF-3, RNF-6
  - **Depende de:** T-02
  - **Hecho cuando:** contrato alineado con plan §2.6; sin lógica de negocio en el archivo de tipos.

### Bloque B — Design tokens

- [x] **T-04** Crear `design-system/tokens.json` según plan §2.3
  - **RF:** RF-1
  - **Depende de:** T-02
  - **Hecho cuando:** JSON válido con `schemaVersion`, colores light/dark, `touchTargetMinPx: 44`, paletas de chart.

- [x] **T-05** Crear `design-system/tokens.ts` (import JSON + tipos exportados)
  - **RF:** RF-1, RNF-6
  - **Depende de:** T-04
  - **Hecho cuando:** `import tokens from './tokens.json'` tipado; export único consumible por Tailwind y componentes.

- [x] **T-06** Extender `tailwind.config.js`: `darkMode: 'class'` + `theme.extend` desde tokens
  - **RF:** RF-1, DT-02, DT-04
  - **Depende de:** T-05
  - **Hecho cuando:** clases utilitarias de color/radio del design system disponibles; build `pnpm build` sin error.

- [x] **T-07** Crear `design-system/motion.css` con reglas `prefers-reduced-motion`
  - **RF:** RF-1
  - **Depende de:** T-06
  - **Hecho cuando:** animaciones no esenciales deshabilitadas o reducidas con `reduce`; importado en `main.jsx`.

### Bloque C — Storage multi-tenant y sesión

- [x] **T-08** Implementar `storage/uiPreferences.ts` (claves `ft:{idUser}:*`)
  - **RF:** RF-4, RF-8, DT-01
  - **Depende de:** T-02
  - **Hecho cuando:** `getThemePreference`, `setThemePreference`, `getOnboardingDismissed`, `setOnboardingDismissed` namespaced por `idUser`.

- [x] **T-09** Tests `storage/uiPreferences.test.ts` (aislamiento entre tenants)
  - **RF:** RF-4, RF-8, RF-10, RNF-7
  - **Depende de:** T-08
  - **Hecho cuando:** usuario 42 y 99 no comparten valores; `pnpm test uiPreferences` pasa.

- [x] **T-10** Crear `storage/clearSessionStorage.ts` (borra solo claves de sesión)
  - **RF:** RF-4, RF-8, DT-06
  - **Depende de:** T-08
  - **Hecho cuando:** función elimina `token`, `username`, `rol`, `permissions`, `idUser`; **no** toca `ft:{idUser}:*`.

- [x] **T-11** Reemplazar `localStorage.clear()` por `clearSessionStorage()` en `Sign.jsx`
  - **RF:** RF-4, RF-8
  - **Depende de:** T-10
  - **Hecho cuando:** login con token inválido no borra `ft:{idUser}:aiConnections.onboardingDismissed` ni tema.

- [x] **T-12** Aplicar logout selectivo en `context/useAuth.jsx` (expiración token)
  - **RF:** RF-4, RF-8
  - **Depende de:** T-10
  - **Hecho cuando:** `verifyExpirationToken` usa `clearSessionStorage`; prefs UI persisten tras logout.

### Bloque D — Motor de tema

- [x] **T-13** Implementar `theme/useTheme.ts` (resolver `light` / `dark` / `system`)
  - **RF:** RF-1, RF-8, DT-02
  - **Depende de:** T-08
  - **Hecho cuando:** hook devuelve `resolvedTheme` y escucha `prefers-color-scheme` cuando preference es `system`.

- [x] **T-14** Tests `theme/useTheme.test.ts`
  - **RF:** RF-1, RF-10, RNF-7
  - **Depende de:** T-13
  - **Hecho cuando:** casos `light`, `dark`, `system` cubiertos; suite pasa.

- [x] **T-15** Implementar `theme/ThemeProvider.tsx` (aplica `dark` en `<html>`)
  - **RF:** RF-1, RF-8
  - **Depende de:** T-13, T-06
  - **Hecho cuando:** árbol autenticado recibe tema coherente; default `system` sin preferencia guardada.

- [x] **T-16** Montar `ThemeProvider` en `main.jsx` o `App.jsx`
  - **RF:** RF-1
  - **Depende de:** T-15
  - **Hecho cuando:** app arranca sin error; toggle manual aún no visible (llega en 3.3).

---

## Oleada 3.1 — Primitivas UI

### Bloque E — Componentes base

- [x] **T-17** Crear `components/ui/Card.tsx` con tokens de superficie y borde
  - **RF:** RF-1
  - **Depende de:** T-06
  - **Hecho cuando:** variantes light/dark legibles; sin colores hardcode fuera de tokens.

- [x] **T-18** Crear `components/ui/Button.tsx` (mín. 44×44px táctil)
  - **RF:** RF-1, RF-5, RNF-3
  - **Depende de:** T-17
  - **Hecho cuando:** `min-h-[44px] min-w-[44px]` en variantes icon; foco visible definido.

- [x] **T-19** Crear `components/ui/EmptyState.tsx` y `ErrorState.tsx`
  - **RF:** RF-9, RNF-4
  - **Depende de:** T-18
  - **Hecho cuando:** props `title`, `description`, `action` / `onRetry`; textos en español por defecto en stories de uso.

- [x] **T-20** Crear `components/ui/LoadingSkeleton.tsx`
  - **RF:** RF-9
  - **Depende de:** T-17
  - **Hecho cuando:** skeleton reutilizable; respeta `prefers-reduced-motion` (sin pulse largo).

- [x] **T-21** Crear `components/ui/Tabs.tsx` con roles ARIA (`tablist`, `tab`, `tabpanel`)
  - **RF:** RF-4, RF-10
  - **Depende de:** T-18
  - **Hecho cuando:** navegación por teclado (←/→ o Tab); `aria-selected` en tab activo.

---

## Oleada 3.1 — Navegación y shell

### Bloque F — Configuración de nav

- [x] **T-22** Crear `config/navigation.ts` con ítems del plan §2.4
  - **RF:** RF-2
  - **Depende de:** T-02
  - **Hecho cuando:** 7 ítems `bottomBar: true` + Users/Config solo `Admin`; tipado `NavItem`.

- [x] **T-23** Implementar `hooks/useNavigation.ts` (filtro rol + ruta activa)
  - **RF:** RF-2
  - **Depende de:** T-22
  - **Hecho cuando:** usuario estándar no ve Users/Config; Admin sí; `isActive(path)` correcto.

- [x] **T-24** Tests `hooks/useNavigation.test.ts`
  - **RF:** RF-2, RF-10, RNF-7
  - **Depende de:** T-23
  - **Hecho cuando:** casos rol `Admin` vs usuario; bottom bar devuelve 7 ítems para estándar.

### Bloque G — Shell

- [x] **T-25** Crear `components/shell/NavItem.tsx` (`aria-current="page"`, label accesible)
  - **RF:** RF-2, RF-10
  - **Depende de:** T-23
  - **Hecho cuando:** link con nombre accesible; estado activo visible y en ARIA.

- [x] **T-26** Migrar `partials/Sidebar.jsx` → `components/shell/Sidebar.tsx`
  - **RF:** RF-1, RF-2, RNF-6
  - **Depende de:** T-25, T-17
  - **Hecho cuando:** sidebar usa `useNavigation`; tokens aplicados; visible solo `lg:`.

- [x] **T-27** Migrar `partials/MobileBottomBar.jsx` → `components/shell/MobileBottomBar.tsx`
  - **RF:** RF-2, RNF-3, DT-09
  - **Depende de:** T-25
  - **Hecho cuando:** 7 ítems en ≤768px; sin scroll horizontal a 320px; `aria-label` en icon-only.

- [x] **T-28** Migrar `partials/MobileTopBar.jsx` → `components/shell/MobileTopBar.tsx`
  - **RF:** RF-1, RF-2
  - **Depende de:** T-17
  - **Hecho cuando:** header mobile con safe-area; coherente con shell.

- [x] **T-29** Crear `components/shell/AppShell.tsx` e integrar en `Layout`
  - **RF:** RF-1, RF-2, RF-9
  - **Depende de:** T-26, T-27, T-28
  - **Hecho cuando:** rutas autenticadas usan shell nuevo; nav global no bloquea durante carga de página.

- [x] **T-30** Unificar estilo `partials/Icons.tsx` con tokens (sin librería nueva)
  - **RF:** RF-1
  - **Depende de:** T-06
  - **Hecho cuando:** stroke/fill coherentes en light/dark; sin nuevos paquetes de iconos.

- [x] **T-31** Tests `components/shell/MobileBottomBar.test.tsx`
  - **RF:** RF-2, RF-10, RNF-7
  - **Depende de:** T-27
  - **Hecho cuando:** 7 links renderizados; `aria-current` en ruta activa; axe 0 serious en componente.

---

## Oleada 3.1 — Dashboard

### Bloque H — Vista y componentes Dashboard

- [x] **T-32** Crear helper `utils/mapDashboardViewModel.ts` (API → `DashboardViewModel`)
  - **RF:** RF-3, RNF-1
  - **Depende de:** T-03
  - **Hecho cuando:** mapeo puro sin recalcular montos; `isEmpty` y `emptyState` derivados correctamente.

- [x] **T-33** Crear `components/dashboard/MonthlySummary.tsx`
  - **RF:** RF-3
  - **Depende de:** T-17, T-32
  - **Hecho cuando:** ingresos, egresos, balance escaneables; delta % visible si existe.

- [x] **T-34** Crear `components/dashboard/RecentMovements.tsx`
  - **RF:** RF-3
  - **Depende de:** T-17
  - **Hecho cuando:** listas ingresos/egresos recientes; responsive sin tabla ancha en mobile.

- [x] **T-35** Theming `components/dashboard/ExpenseCategoryChart.tsx` (paleta tokens)
  - **RF:** RF-3, DT-07
  - **Depende de:** T-05, T-15
  - **Hecho cuando:** gráfico legible en light y dark; leyenda o etiquetas no solo color.

- [x] **T-36** Crear `components/dashboard/DashboardEmpty.tsx`
  - **RF:** RF-3, RF-9
  - **Depende de:** T-19
  - **Hecho cuando:** CTA «Registrar gasto» → `/expense` cuando no hay datos del mes.

- [x] **T-37** Migrar `pages/Dashboard.jsx` → `pages/Dashboard.tsx`
  - **RF:** RF-3, RNF-6
  - **Depende de:** T-33, T-34, T-35, T-36
  - **Hecho cuando:** layout rediseñado; mismas fuentes de datos (`useLastMovements`, etc.); sin scroll horizontal 320px.
  - **Nota 2026-12-01:** la ruta sigue sin montar `MonthlySummary`, `RecentMovements` ni `DashboardEmpty`. El estado vacío de RF-3 no se ve. Se reconecta al limpiar el Dashboard; hasta entonces estos componentes no cuentan como entregados en pantalla.

- [x] **T-38** Estados carga/error en Dashboard (`LoadingSkeleton`, `ErrorState`)
  - **RF:** RF-9
  - **Depende de:** T-37, T-19, T-20
  - **Hecho cuando:** loading muestra skeleton; fallo API muestra mensaje ES + reintentar.

- [x] **T-39** Lazy load del gráfico de categorías en Dashboard
  - **RF:** RF-3, RNF-2
  - **Depende de:** T-35
  - **Hecho cuando:** chart cargado bajo demanda (`React.lazy` o dynamic import); LCP no bloqueado por Apex/Recharts en first paint.

- [x] **T-40** Tests `pages/Dashboard.test.tsx` (empty + summary + axe)
  - **RF:** RF-3, RF-9, RF-10, RNF-7
  - **Depende de:** T-37, T-01
  - **Hecho cuando:** empty state y summary renderizan; axe 0 critical/serious en test.

---

## Oleada 3.1 — Conexiones IA

### Bloque I — Onboarding y páginas MCP

- [x] **T-41** Implementar `hooks/useAiConnectionsOnboarding.ts`
  - **RF:** RF-4, DT-05
  - **Depende de:** T-08
  - **Hecho cuando:** checklist visible si no dismissed; `dismiss()` persiste; `showAgain()` resetea.

- [x] **T-42** Tests `hooks/useAiConnectionsOnboarding.test.ts`
  - **RF:** RF-4, RNF-7
  - **Depende de:** T-41
  - **Hecho cuando:** dismiss/show again y persistencia por `idUser` verificados.

- [x] **T-43** Crear `components/ai-connections/OnboardingChecklist.tsx` (inline, 3 pasos)
  - **RF:** RF-4, RF-9, RNF-4
  - **Depende de:** T-41, T-17
  - **Hecho cuando:** pasos numerados visibles; botón descartar; enlace «Ver guía de nuevo» cuando dismissed.

- [x] **T-44** Integrar checklist y `Tabs` en `pages/AiConnections.tsx`
  - **RF:** RF-4, RF-10
  - **Depende de:** T-43, T-21
  - **Hecho cuando:** checklist arriba de tabs OAuth/PAT; comportamiento Fase 2 intacto (revocar, PAT, etc.).

- [x] **T-45** Alinear visual `pages/AiConnectionSuccess.tsx` con Conexiones IA
  - **RF:** RF-4, RF-1
  - **Depende de:** T-17
  - **Hecho cuando:** misma familia tipográfica/colores; CTAs accesibles; estados connected/denied en español.

- [x] **T-46** Extender `pages/AiConnections.test.tsx` (checklist + axe)
  - **RF:** RF-4, RF-10, RNF-7
  - **Depende de:** T-44, T-01
  - **Hecho cuando:** tests existentes en verde; axe 0 critical/serious; checklist dismiss cubierto.

---

## Oleada 3.1 — Cierre QA

### Bloque J — Verificación y entrega 3.1

- [x] **T-47** Crear `test/fixtures/lighthouse-dataset.md` (dataset referencia RNF-2)
  - **RF:** RNF-2, DT-10
  - **Depende de:** T-00
  - **Hecho cuando:** documento describe usuario con ≥20 movimientos, 3 categorías, 1 wallet, prefs dashboard off.

- [x] **T-48** Crear `specs/004-finance-tracking-ui-ux/a11y-checklist.md` (plantilla 10 ítems)
  - **RF:** RF-10
  - **Depende de:** T-29, T-37, T-44
  - **Hecho cuando:** checklist copiable con casillas; referencia plan §4.3.

- [x] **T-49** Ejecutar checklist manual A11y oleada 3.1 y registrar resultados
  - **RF:** RF-10
  - **Depende de:** T-48
  - **Hecho cuando:** ítems 1–4 y 9–10 de plan §4.3 marcados pass/fail con notas en `a11y-checklist.md`.

- [x] **T-50** Medición Lighthouse mobile en Dashboard (cierre 3.1)
  - **RF:** RNF-2
  - **Depende de:** T-37, T-39, T-47
  - **Hecho cuando:** `pnpm build && pnpm preview`; Performance ≥ 80 y LCP < 2.5 s documentados con captura o log.

- [x] **T-51** Regresión completa `pnpm test` back + front
  - **RF:** RNF-1, RNF-7
  - **Depende de:** T-40, T-46, T-31, T-09, T-14
  - **Hecho cuando:** ambas suites en verde; sin fallos en tests MCP existentes.

- [x] **T-52** Cierre oleada 3.1 (criterios spec § Oleada 3.1)
  - **RF:** RF-1, RF-2, RF-3, RF-4, RF-9, RF-10, RNF-2
  - **Depende de:** T-49, T-50, T-51
  - **Hecho cuando:** checklist spec 3.1 ítems 1–5 cumplidos; shell navegable a todas las rutas autenticadas.

---

## Oleada 3.2 — Income y Expense

### Bloque K — Patrón movimientos unificado

- [x] **T-53** Crear `components/movements/MovementForm.tsx` (modal, errores por campo)
  - **RF:** RF-5, RF-9, RNF-4
  - **Depende de:** T-18, T-21
  - **Hecho cuando:** campos obligatorios con error visible; datos preservados al fallar validación; touch 44px.

- [x] **T-54** Crear `components/movements/MovementList.tsx` (cards mobile / tabla desktop)
  - **RF:** RF-5, RNF-3
  - **Depende de:** T-17
  - **Hecho cuando:** sin scroll horizontal 320px; lista larga con scroll vertical.

- [x] **T-55** Crear `components/movements/MovementFilters.tsx`
  - **RF:** RF-5
  - **Depende de:** T-18
  - **Hecho cuando:** mismos filtros que hoy (fecha, categoría, etc.); capacidades no eliminadas.

- [x] **T-56** Crear `components/movements/MovementPageTemplate.tsx`
  - **RF:** RF-5, DT-08
  - **Depende de:** T-53, T-54, T-55, T-19, T-20
  - **Hecho cuando:** layout común recibe `movementType: 'income' | 'expense'`; loading/error/empty integrados.

- [x] **T-57** Migrar `pages/Expenses.jsx` → `pages/Expenses.tsx` con template
  - **RF:** RF-5, RNF-6
  - **Depende de:** T-56
  - **Hecho cuando:** paridad funcional con pantalla anterior; usa `useMovements` sin duplicar lógica.

- [x] **T-58** Migrar `pages/DashIncomes.jsx` → `pages/Income.tsx` con template
  - **RF:** RF-5, RNF-6
  - **Depende de:** T-56
  - **Hecho cuando:** mismos patrones que Expense; ruta `/income` actualizada en `App.jsx` si aplica.

- [x] **T-59** Tests `pages/Expenses.test.tsx` y `pages/Income.test.tsx` + axe
  - **RF:** RF-5, RF-9, RF-10, RNF-7
  - **Depende de:** T-57, T-58
  - **Hecho cuando:** error de API visible; axe 0 critical/serious en ambas páginas.

- [x] **T-60** Checklist manual A11y ítems 5 (zoom 200% formulario) — oleada 3.2
  - **RF:** RF-5, RF-10
  - **Depende de:** T-57
  - **Hecho cuando:** ítem 5 de `a11y-checklist.md` pass en Income o Expense.

- [x] **T-61** Regresión `pnpm test` y cierre oleada 3.2
  - **RF:** RF-5, RF-9, RF-10, RNF-1, RNF-7
  - **Depende de:** T-59, T-60
  - **Hecho cuando:** criterios spec oleada 3.2 ítems 6–8 cumplidos; **sin** re-medición Lighthouse.

---

## Oleada 3.3 — Savings, Budgets y Cuenta

### Bloque L — Savings

- [x] **T-62** Crear `components/savings/WalletCard.tsx` y `SavingsEmpty.tsx`
  - **RF:** RF-6, RF-9
  - **Depende de:** T-17, T-19
  - **Hecho cuando:** saldos multi-moneda legibles en mobile; empty con CTA crear wallet.

- [x] **T-63** Rediseñar `pages/Savings.tsx` con tokens y componentes savings
  - **RF:** RF-6, RNF-6
  - **Depende de:** T-62
  - **Hecho cuando:** depósitos/retiros/transferencias con flujo existente; solo presentación mejorada.

### Bloque M — Budgets

- [x] **T-64** Crear `components/budgets/BudgetProgressBar.tsx` (progreso + texto, no solo color)
  - **RF:** RF-7, RF-10
  - **Depende de:** T-17
  - **Hecho cuando:** muestra monto usado / límite en texto; `aria-valuenow` o equivalente.

- [x] **T-65** Rediseñar `pages/Budgets.tsx` con barra y empty state
  - **RF:** RF-7, RF-9
  - **Depende de:** T-64, T-19
  - **Hecho cuando:** sin presupuestos → guía crear primero; progreso visual claro por categoría.

### Bloque N — Cuenta y tema

- [x] **T-66** Crear `components/account/ThemePreferenceField.tsx` (claro / oscuro / sistema)
  - **RF:** RF-8, RF-1, HU-6
  - **Depende de:** T-13, T-08
  - **Hecho cuando:** cambio persiste en `ft:{idUser}:themePreference`; shell actualiza al guardar.

- [x] **T-67** Migrar `pages/Account.jsx` → `pages/Account.tsx` (perfil + prefs dashboard + tema)
  - **RF:** RF-8, RF-9, RNF-6
  - **Depende de:** T-66, T-18
  - **Hecho cuando:** formulario accesible por teclado; feedback éxito/error en español; `showSavingsTotalOnDashboard` operativo.

- [x] **T-68** Tests `pages/Savings.test.tsx`, `Budgets.test.tsx`, `Account.test.tsx` + axe
  - **RF:** RF-6, RF-7, RF-8, RF-10, RNF-7
  - **Depende de:** T-63, T-65, T-67
  - **Hecho cuando:** theme toggle testeado; axe 0 critical/serious en las tres páginas.

- [x] **T-69** Checklist manual A11y ítems 6–8 (tema, gráfico, presupuesto)
  - **RF:** RF-7, RF-8, RF-10
  - **Depende de:** T-67, T-65, T-35
  - **Hecho cuando:** ítems 6–8 de `a11y-checklist.md` pass documentados.

- [x] **T-70** Regresión Lighthouse Dashboard (cierre 3.3)
  - **RF:** RNF-2
  - **Depende de:** T-63, T-65, T-67, T-47
  - **Hecho cuando:** misma medición que T-50; Performance ≥ 80 y LCP < 2.5 s sin regresión.

- [x] **T-71** Regresión `pnpm test` back + front (pre-3.5)
  - **RF:** RF-6, RF-7, RF-8, RF-9, RF-10, RNF-1, RNF-7
  - **Depende de:** T-68, T-69, T-70
  - **Hecho cuando:** tests en verde; **cierre Fase 3 pendiente oleada 3.5 (RF-11)**.

---

## Oleada 3.5 — QA visual: contraste y espaciado *(bloqueante cierre Fase 3)*

> Remediación de inconsistencias detectadas en revisión manual (Conexiones IA, Dashboard, componentes legacy). Ver [visual-qa-checklist.md](./visual-qa-checklist.md).

- [x] **T-74** Ejecutar inventario de botones y medición de contraste (light + dark) en pantallas 3.1–3.3
  - **RF:** RF-11
  - **Depende de:** T-71
  - **Hecho cuando:** tabla «Inventario de botones» en `visual-qa-checklist.md` completa con ratios anotados.
  - **Nota:** causa raíz Pico.css documentada; inventario actualizado en checklist.

- [x] **T-75** Migrar botones legacy en Conexiones IA (`OAuth`, `Token`, `Descartar`, tabs) a `ui/Button`
  - **RF:** RF-4, RF-11
  - **Depende de:** T-74
  - **Hecho cuando:** ítems 1–6 del checklist Conexiones IA en `[x]`; contraste ≥ AA medido.

- [x] **T-76** Normalizar espaciado y botones en Dashboard (tablas, notificaciones, cards legacy)
  - **RF:** RF-3, RF-11
  - **Depende de:** T-74
  - **Hecho cuando:** ítems 7–12 del checklist Dashboard en `[x]`; sin scroll-x en 375px.

- [x] **T-77** Auditar Income, Expense, Savings, Budgets, Cuenta (contraste + espaciado)
  - **RF:** RF-5–RF-8, RF-11
  - **Depende de:** T-74
  - **Hecho cuando:** ítems 13–18 del checklist en `[x]`.

- [ ] **T-78** Cierre oleada 3.5: checklist visual ≥ 90 %, regresión tests + axe, actualizar evidencia issue #8
  - **RF:** RF-11, RF-10, RNF-7
  - **Depende de:** T-75, T-76, T-77
  - **Hecho cuando:** criterios spec cierre Fase 3 ítems 20–23 cumplidos; verificación manual 375px + capturas light/dark.
  - **Nota 2026-12-01:** sigue abierto. Faltan las capturas light/dark, la medición manual en 375px y la evidencia del issue #8. La regresión automatizada no alcanza para cerrarlo.

- [x] **T-79** Corregir la verificación de expiración de sesión en rutas protegidas y en la landing
  - **RF:** RF-4, RF-8 (las preferencias de tema y de onboarding no se borran con la sesión)
  - **Depende de:** T-08
  - **Hecho cuando:** con token expirado (`error: 'Token expirado'`) la ruta protegida redirige a `/sign-in` y `clearSessionStorage` borra solo las claves de sesión; un token vigente deja ver la ruta; sin token, `Home` no ejecuta `localStorage.clear()`.

---

## Oleada 3.4 — Opcional (Home + auth)

> No bloquea cierre Fase 3 ni issue #8.

- [ ] **T-72** Aplicar tokens RF-1 a `pages/Home.jsx`
  - **RF:** RF-1
  - **Depende de:** T-06, T-71
  - **Hecho cuando:** Home público coherente tipografía/color con shell autenticado.

- [ ] **T-73** Aplicar tokens RF-1 a `Sign.jsx` y `ForgotPasword.jsx`
  - **RF:** RF-1
  - **Depende de:** T-72
  - **Hecho cuando:** pantallas auth alineadas light/dark; sin cambiar flujos de login.

---

## Resumen de cobertura RF / RNF

| ID | Tareas principales |
|----|-------------------|
| **RF-1** | T-04–T-07, T-15–T-17, T-26–T-30, T-45, T-66 |
| **RF-2** | T-22–T-31 |
| **RF-3** | T-03, T-32–T-40 |
| **RF-4** | T-08, T-11–T-12, T-41–T-46 |
| **RF-5** | T-18, T-53–T-61 |
| **RF-6** | T-62–T-63, T-68 |
| **RF-7** | T-64–T-65, T-68–T-69 |
| **RF-8** | T-08–T-12, T-13, T-66–T-67, T-68 |
| **RF-9** | T-19–T-20, T-29, T-36–T-38, T-43, T-53–T-56, T-62, T-65, T-67 |
| **RF-10** | T-01, T-09, T-14, T-21, T-24–T-25, T-31, T-40, T-46, T-48–T-49, T-59–T-61, T-64, T-68–T-69, T-78 |
| **RF-11** | T-74–T-78 |
| **RNF-1** | T-00, T-32, T-51, T-61, T-71 |
| **RNF-2** | T-39, T-47, T-50, T-70 |
| **RNF-3** | T-18, T-27, T-54 |
| **RNF-4** | T-19, T-43, T-53 (mensajes ES) |
| **RNF-5** | (sin tareas — stack sin cambios) |
| **RNF-6** | T-01–T-02, T-05–T-06, T-26–T-28, T-37, T-57–T-58, T-63, T-67 |
| **RNF-7** | T-00, T-09, T-14, T-24, T-31, T-40, T-46, T-51, T-59, T-61, T-68, T-71 |

**Total:** 74 tareas (T-00…T-73) · **Estimación oleada 3.1:** T-00…T-52 · **3.2:** T-53…T-61 · **3.3:** T-62…T-71 · **3.4 opc.:** T-72…T-73
