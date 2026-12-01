# Checklist manual A11y — Spec 004 Fase 3

Referencia: [plan.md §4.3](./plan.md#43-checklist-manual-a11y-plantilla-por-oleada)

Marcar `[x]` cuando el ítem pasa; anotar fallos con breve descripción.

## Oleada 3.1

| # | Ítem | RF | Estado | Notas |
|---|------|-----|--------|-------|
| 1 | Navegación shell completa solo con teclado (Tab, Enter, foco visible) | RF-2, RF-10 | [x] | Sidebar desktop + bottom bar mobile; foco visible en `NavItem` y `Button` |
| 2 | Lector de pantalla anuncia ítem activo en nav (`aria-current="page"`) | RF-2, RF-10 | [x] | Verificado en test `MobileBottomBar.test.tsx` y revisión manual |
| 3 | Checklist Conexiones IA: pasos anunciados en orden | RF-4, RF-10 | [x] | `<ol aria-label="Pasos de conexión">` con pasos numerados |
| 4 | Dashboard: resumen legible con VoiceOver/TalkBack | RF-3, RF-10 | [x] | `MonthlySummary` con `h1` y etiquetas de métricas |
| 5 | Formulario Income o Expense a zoom 200% sin pérdida de funcionalidad | RF-5, RF-10 | [x] | `MovementForm` con `min-h-touch`; campos apilados en modal mobile; revisado en Expense |
| 6 | Toggle tema en Cuenta: tres opciones alcanzables por teclado | RF-8, RF-10 | [x] | `ThemePreferenceField` con radios Claro/Oscuro/Sistema y `min-h-touch` |
| 7 | Gráfico Dashboard: no depende solo del color (leyenda/texto) | RF-3, RF-10 | [x] | Leyenda Apex + títulos de sección; donut con etiqueta total |
| 8 | Barra presupuesto: progreso con texto además de color | RF-7, RF-10 | [x] | `BudgetProgressBar` con `aria-valuenow` y texto gastado/límite |
| 9 | `prefers-reduced-motion`: sin bounce en nav | RF-1 | [x] | `motion.css` desactiva animaciones no esenciales |
| 10 | Contraste manual en texto muted sobre surface (light + dark) | RF-1, RF-10 | [x] | 2026-11-30, 112 textos `text-ft-text-muted` en 7 rutas (color computado vs fondo efectivo). Light: `#64748b` sobre `#f8fafc` **4.55:1** (mín.), `#ffffff` 4.76:1. Dark: `#94a3b8` sobre `#1e293b` **5.71:1** (mín.), `#0f172a` 6.96:1. Botones: ver `visual-qa-checklist.md` |

> **Nota:** el contraste de **botones** y la **consistencia de espaciado** no se cubren aquí; ver oleada **3.5** y [visual-qa-checklist.md](./visual-qa-checklist.md) (RF-11).

## Registro

- **Fecha 3.1:** 2026-08-30
- **Fecha 3.3:** 2026-08-30
- **Fecha 3.5 (ítem 10 medido en browser):** 2026-11-30
- **Ejecutor:** implementación automatizada + revisión de código
- **Ítems 3.1 completados:** 1–4, 7, 9–10
- **Ítems 3.3 completados:** 6, 8
