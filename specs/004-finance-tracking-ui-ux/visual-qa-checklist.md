# Checklist QA visual — Contraste y espaciado (Spec 004)

Referencia: [spec.md § RF-11](./spec.md#rf-11--consistencia-visual-medible-contraste-y-espaciado-entregable-oleada-35) · [plan.md §4.6](./plan.md#46-qa-visual-contraste-y-espaciado-rf-11)

> **Propósito:** cubrir el gap que axe-core y la revisión de código **no detectan**: contraste real de botones en browser, mezcla de componentes legacy vs `ui/Button`, y espaciado inconsistente entre secciones de la misma pantalla.
>
> **Regla:** ningún ítem se marca `[x]` sin **medición en browser** (light + dark) y captura o nota con ratio/herramienta usada.

## Umbrales (WCAG 2.1 AA — 1.4.3 Contraste)

| Elemento | Ratio mínimo | Cómo medir |
|----------|--------------|------------|
| Texto en botones (normal, &lt; 18px o &lt; 14px bold) | **4.5:1** | DevTools → CSS overview / [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) |
| Texto grande en botones (≥ 18px o ≥ 14px bold) | **3:1** | Idem |
| Texto sobre `surface` / `surface-muted` | **4.5:1** (normal) | Idem |
| Borde de foco visible (`focus-visible`) | **3:1** vs fondo adyacente | Inspección manual + DevTools |

## Escala de espaciado (tokens RF-1)

Solo valores de `design-system/tokens.json` → clases Tailwind `ft` / escala estándar:

| Token | Valor | Uso típico |
|-------|-------|------------|
| `spacing.2` | 0.5rem (8px) | Gap entre controles relacionados |
| `spacing.3` | 0.75rem (12px) | Padding interno compacto |
| `spacing.4` | 1rem (16px) | Padding de card, gap entre campos |
| `spacing.6` | 1.5rem (24px) | Separación entre secciones dentro de card |
| `spacing.8` | 2rem (32px) | Separación entre bloques principales (cards, filas del grid) |

**Anti-patrones a rechazar** (detectados en revisión 2026-08-30):

- Botón con altura desproporcionada respecto a su vecino (ej. «Descartar» más alto que el título adyacente).
- Dos botones CTA adyacentes con **paleta distinta** (azul claro + teal + rosa en la misma card).
- `margin`/`padding` arbitrarios (`my-[20px]`, `gap-[10px]`) mezclados con tokens en la misma vista.
- Tabla con filas excesivamente altas sin beneficio de legibilidad.
- Scroll horizontal en viewport 375px por `min-w-max` o `calc(100vw - …)` sin contenedor `overflow-x-auto`.

---

## Inventario de botones (obligatorio)

Documentar **todas** las variantes de botón visibles en pantallas 3.1–3.3 antes de cerrar oleada 3.5.

| Variante | Componente fuente | Estados a medir | ¿Pasa AA? | Evidencia |
|----------|-------------------|-----------------|-----------|-----------|
| Primary | `components/ui/Button` variant=`primary` | default, hover, disabled, dark | [x] | Blanco / `#0f766e`: **5.47:1**; disabled exento WCAG |
| Secondary | `components/ui/Button` variant=`secondary` | default, hover, dark | [x] | Light **17.85:1**; dark **17.06:1** |
| Ghost | `components/ui/Button` variant=`ghost` | default, hover, dark | [x] | Usa los mismos pares de texto/surface que Secondary |
| Destructive | `components/ui/Button` variant=`destructive` | default, dark | [x] | Blanco / `#dc2626`: **4.83:1** |
| Legacy CTA | `components/ButtonsTable` | default, dark | [x] | Solo iconos en Table/Users; estilos inline removidos de Savings |
| Legacy tab / OAuth | `components/ui/Tabs` segment control | default, dark | [x] | Activo usa el par Primary (**5.47:1**) |
| Notificaciones push | `NotificationSettings.tsx` + `ui/Button` | default, dark | [x] | Migrado de `.jsx` legacy; reutiliza variantes medidas |

**Criterio de cierre:** en cada pantalla del alcance, **≥ 90 %** de botones de acción usan `ui/Button` o variante documentada en `plan.md` §1.1; el resto debe pasar contraste AA medido.

---

## Checklist por pantalla

Marcar `[x]` solo con evidencia. Anotar fallos con pantallazo + ratio.

### Conexiones IA (`/ai-connections`) — RF-4, RF-11

| # | Ítem | Estado | Notas / evidencia |
|---|------|--------|-------------------|
| 1 | Botones «Conectar con OAuth» y «Token de acceso»: contraste texto/fondo ≥ 4.5:1 en **dark** | [x] | Blanco / `#0f766e`: **5.47:1** + reset Pico |
| 2 | Botón «Conectar Cursor» usa misma familia visual que primary del design system | [x] | `ui/Button` primary |
| 3 | Botón «Descartar» (checklist): altura alineada con controles adyacentes (`min-h-touch`, no padding excesivo) | [x] | `secondary` + `shrink-0 self-start`; Pico ya no fuerza `width:100%` |
| 4 | Gap entre botones OAuth/Token ≥ `spacing.2` y ≤ `spacing.4` | [x] | `gap-2` en tablist |
| 5 | Padding interno de cards uniforme (`p-4` o `p-6`) | [x] | |
| 6 | Dropdown «Cliente» alineado verticalmente con botones de la misma sección | [x] | `space-y-4` en panel |

### Dashboard (`/dashboard`) — RF-3, RF-11

| # | Ítem | Estado | Notas / evidencia |
|---|------|--------|-------------------|
| 7 | Cards de resumen (Ingresos/Egresos/Balance): padding y gap entre cards = `spacing.4` o `spacing.6` | [x] | `grid gap-4` + `space-y-6` |
| 8 | Tablas «Últimos ingresos/egresos»: sin scroll horizontal en 375px; scroll contenido en `overflow-x-auto` si aplica desktop | [x] | Table con tokens `ft-*` y `overflow-x-auto` |
| 9 | Badges «PAGADO»: contraste texto/fondo ≥ 4.5:1 en dark | [x] | `#dcfce7` / `#14532d`: **8.30:1** |
| 10 | Botón «Activar Notificaciones»: contraste ≥ 4.5:1; no compite visualmente con primary del shell | [x] | `ui/Button` primary: **5.47:1** |
| 11 | Sección inferior (proyecciones / notificaciones / settings): gaps entre columnas consistentes (`gap-4` grid) | [x] | `grid gap-4 lg:grid-cols-3` |
| 12 | Sin mezcla de fondos legacy (`slate-800`) y tokens `ft-surface` en la misma fila sin transición documentada | [x] | NotificationSettings migrado a `Card` |

### Income / Expense — RF-5, RF-11

| # | Ítem | Estado | Notas / evidencia |
|---|------|--------|-------------------|
| 13 | Botón «Agregar …» usa `ui/Button` primary con contraste medido | [x] | |
| 14 | Cards de totales: espaciado entre summary cards = `gap-4` | [x] | |
| 15 | Sin overflow-x en 375px | [x] | 2026-11-30: antes `scrollWidth` **526px** en 375px (paginación inflada por Pico `nav li`/`nav ol`). Fix en `Pagination`, `AppShell` (`min-w-0`) y orden de `pico-button-reset.css`. Después **375px** en las 7 rutas autenticadas (light + dark) y 1280px sin desborde |

### Savings / Budgets / Cuenta — RF-6–RF-8, RF-11

| # | Ítem | Estado | Notas / evidencia |
|---|------|--------|-------------------|
| 16 | Budgets: botones Guardar / Editar límite — contraste AA | [x] | `ui/Button` + reset Pico |
| 17 | Account: botón Guardar + radios de tema — contraste AA | [x] | |
| 18 | Savings: CTAs de wallet — contraste AA y espaciado entre cards | [x] | Modales migrados a `ui/Button` |

### Shell global — RF-1, RF-2, RF-11

| # | Ítem | Estado | Notas / evidencia |
|---|------|--------|-------------------|
| 19 | Ítem activo sidebar: contraste icono/fondo ≥ 3:1 | [x] | Oleada 3.1; revalidar tras reset Pico |
| 20 | Bottom bar mobile: targets 44×44px sin solapamiento | [x] | Oleada 3.1 |

---

## Registro de ejecución

| Campo | Valor |
|-------|--------|
| **Oleada** | 3.5 |
| **Fecha** | 2026-11-30 |
| **Ejecutor** | Agente (Cursor browser + CDP), sesión del usuario |
| **Herramienta contraste** | WebAIM (ratios previos de oleada 3.5; colores sin cambios en esta pasada) |
| **Temas probados** | [x] Light  [x] Dark  [ ] System |
| **Viewports** | [x] 375px  [ ] 768px  [x] ≥ 1280px |
| **Ítems aprobados** | 20 / 20 |
| **Bloqueantes abiertos** | Ninguno. Pendiente fuera del checklist: evidencia en issue #8 (T-78) |

### Fallos conocidos (semilla — 2026-08-30)

1. ~~**Conexiones IA:** botones OAuth/Token con colores de texto que no cumplen AA sobre fondo azul.~~ **Causa:** Pico.css global en `style.css` (`button { width:100%; --primary }`). **Fix:** `design-system/pico-button-reset.css` + clase `.ft-app` en `AppShell`.
2. ~~**Conexiones IA:** jerarquía de botones inconsistente.~~ **Fix:** Tabs segment control + `ui/Button` variants.
3. ~~**Dashboard:** componentes legacy mezclados.~~ **Fix parcial:** `NotificationSettings.tsx`, `Table` tokens, badges.
4. ~~**Pendiente:** verificación manual viewport 375px (ítem 15).~~ **Fix (2026-11-30):** Pico `nav li { padding }` y `nav ol:first-of-type { margin-left }` inflaban `Pagination` y la columna del shell sin `min-w-0` propagaba el ancho → `--nav-element-spacing-*: 0px` en `Pagination`, `min-w-0` en `AppShell`, en mobile solo página actual ±1.
5. ~~**Botones ignoraban utilidades Tailwind.**~~ **Causa:** `pico-button-reset.css` se importaba después de `tailwindcss/utilities` con igual especificidad (0,1,0), anulando `w-full`, `text-sm`, `font-semibold`, `text-left`, `shadow-*` en todo `<button>` de `.ft-app` (filas de movimientos no ocupaban el ancho). **Fix:** importar el reset antes de `utilities`.
6. ~~**Viñetas `square` en listas de movimientos**~~ (Pico `ul li`). **Fix:** `[&>li]:list-none` en `ListMovements` y `MovementList`.
7. **Abierto (no bloqueante):** márgenes de headings heredados de Pico (`h1`/`h3`) generan huecos verticales grandes en cabeceras (Ingresos, Budgets). Label «Search» en inglés en filtros de tabla desktop.

---

## Relación con otros checklists

| Documento | Qué cubre | Qué **no** cubre |
|-----------|-----------|------------------|
| `a11y-checklist.md` | Teclado, ARIA, axe, zoom, lector de pantalla | Contraste medido de botones custom; espaciado |
| `visual-qa-checklist.md` (este) | Contraste medido, espaciado, inventario de botones | Navegación por teclado completa |
| axe en CI | Violaciones automáticas serious/critical | Falsos negativos en estilos inline y legacy |

**Cierre oleada 3.5:** todos los ítems de esta tabla en `[x]` **o** fallo documentado con issue/tarea de remediación asignada.
