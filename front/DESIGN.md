---
name: FinanceTracking
description: A calm, ledger-style money tracker in Spanish (es-AR) where the amount is the protagonist.
colors:
  primary: "#0f766e"
  primary-dark: "#14b8a6"
  surface: "#ffffff"
  surface-dark: "#0f172a"
  surface-muted: "#f8fafc"
  surface-muted-dark: "#1e293b"
  text: "#0f172a"
  text-dark: "#f8fafc"
  text-muted: "#64748b"
  text-muted-dark: "#94a3b8"
  border: "#e2e8f0"
  border-dark: "#334155"
  success: "#16a34a"
  warning: "#d97706"
  danger: "#dc2626"
  danger-dark: "#f87171"
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontFeature: "\"tnum\""
  headline:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  md: "8px"
  lg: "12px"
  xl: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "44px"
  button-destructive:
    backgroundColor: "{colors.danger}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "44px"
  sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
---

# Design System: FinanceTracking

## Overview

**Creative North Star: "El libro mayor" (the ledger)**

Money screens earn trust through clarity, not decoration. The system reads like a well-kept ledger: one figure in charge per screen, rows grouped by day, amounts aligned right with an explicit sign, states written out in words. It lives inside the existing teal and slate identity and evolves it rather than replacing it.

Density is calm and generous vertically; hierarchy comes from size, weight and spacing, never from ornament. Everything works one-handed on a phone first, in light and dark.

**Key Characteristics:**
- The amount is the protagonist: es-AR formatted (`$ 29.118,00`), tabular numerals, explicit sign (−/+).
- Red and green mean money state only; teal means "you can act here".
- Primary actions sit in the thumb zone, never under other UI.
- Destructive actions are separate, plain-language and confirmed.
- No claims of security, certification or custody anywhere in the interface (PRODUCT.md brand commitments).

## Colors

Restrained: slate neutrals carry the screen, one teal accent marks actions, semantic colors are reserved.

### Primary
- **Ledger Teal** (#0f766e light, #14b8a6 dark): primary buttons, active navigation, focus rings, the highlight tint of a just-saved row.

### Neutral
- **Paper / Ink** (#ffffff on #0f172a; muted surface #f8fafc / #1e293b): page and sheet surfaces.
- **Slate Text** (#0f172a / #f8fafc; muted #64748b / #94a3b8): text and secondary labels.
- **Hairline** (#e2e8f0 / #334155): the only elevation device (borders and dividers).

### Semantic
- **Danger** (#dc2626 / #f87171): expense status "No pagado", destructive actions, error alerts.
- **Success** (#16a34a / #22c55e): income amounts and "Pagado".
- **Warning** (#d97706 / #fbbf24): "Pendiente".

### Named Rules
**The Semantic Color Rule.** Red and green never decorate. They appear only where they state a fact about money.
**The Teal Means Act Rule.** Teal is reserved for things the user can press or that are focused.

## Typography

**UI Font:** the platform system stack (`ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`). No webfont, no Google Fonts.

**Character:** neutral and legible; the numerals do the talking.

### Hierarchy
- **Display** (600, 1.875rem, 1.1): the period total and the amount in a detail sheet.
- **Headline** (700, 1.5rem): page title.
- **Title** (600, 1.125rem): sheet titles.
- **Body** (400–500, 0.875rem, 1.5): rows, descriptions, form values.
- **Label** (600, 0.75rem): status chips, day group headers.

### Named Rules
**The Tabular Figures Rule.** Every amount, count and date uses `tabular-nums` so columns align and digits do not jitter.

## Layout

Mobile first, single column, 16px page gutters. Vertical rhythm is generous (24px between blocks). The bottom navigation bar is fixed; the primary page action floats 12px above it (`bottom: 4rem + safe-area + 0.75rem`) and becomes inline from `lg`. Sheets keep their footer outside the scrolling body, with safe-area padding. Touch targets are at least 44px.

## Elevation & Depth

Flat by default: depth comes from 1px hairline borders and tonal surfaces, not shadows. The only shadows are the floating primary action and open sheets, which sit in the browser top layer above the fixed bar.

### Named Rules
**The Border-Only Rule.** Cards and lists are separated by hairlines. No decorative shadows, gradients or glows.

## Shapes

12px (`rounded-ft-lg`) is the working radius for buttons, inputs and cards; sheets use 16px (`rounded-ft-xl`) on their top corners on mobile and all corners from `md`. Status chips are small rounded pills.

## Components

### Buttons
- **Shape:** 12px radius, 44px minimum height.
- **Primary:** teal fill, white text; one per context ("Agregar egreso", "Editar").
- **Secondary / Ghost:** outlined or transparent; destructive-in-context actions use the danger color for text (ghost) or fill (confirmation).
- **Focus:** 2px teal outline with offset. Disabled drops to 50% opacity.

### Sheets (native `<dialog>`)
Bottom sheet on mobile, centered dialog from `md`. Title, scrolling body, fixed footer. Closes with Esc, backdrop tap or the close button. Focus lands on the title, or on the safest action when a confirmation marks `data-autofocus`. Errors from saving or deleting appear inside the open sheet as `role="alert"`.

### Period summary
One bordered block: label, large total, a divider, helper text and the movement count. Without an exchange rate the total shows "—" and says why; it never shows a fake `$ 0`.

### Ledger list
Rows grouped by day (`Hoy`, `Ayer`, `15 ago`). Left: detail (truncated) and payment method with a status chip for expenses. Right: signed amount. A just-saved row gets a teal tint for about four seconds and a screen-reader-only "Recién guardado".

### Page layout
Every page uses `PageContainer` (width, 24px rhythm, bottom padding so the fixed bar never covers content), `PageHeader` (the only `h1`, a one-line description, optional inline action) and `FloatingAction` for the single primary action (thumb zone on mobile, inline from `lg`). No eyebrows, icon tiles or centred titles.

### Confirmation and notices
Destructive actions open `ConfirmSheet` (plain-language message naming what is affected, focus on Cancelar); `window.confirm` is never used. Toasts use `Popups` with `tone` (`success` / `error`): hairline surface, coloured start edge, and a screen-reader prefix so the state is never colour alone. Load failures use `ErrorState` with a retry.

### Money
All amounts go through `formatMoney` (es-AR, row currency, tabular numerals). `{ whole: true }` hides cents for ARS in overview blocks only.

### Inputs
Bordered 12px fields with visible labels. The amount field is first, large and numeric (`inputmode="decimal"`). Search is a single field with one leading icon.

## Do's and Don'ts

### Do:
- **Do** format money with es-AR and the row's own currency; show the sign.
- **Do** write status as text ("Pagado", "Pendiente", "No pagado"), never color alone.
- **Do** confirm deletion in plain language naming the movement and amount.
- **Do** keep every actionable control at least 44px and clear of the bottom bar.

### Don't:
- **Don't** add icon-tile cards, gradients, neon or gamification.
- **Don't** show seals, locks or phrases such as "seguridad bancaria".
- **Don't** reintroduce Google Fonts or Ubuntu.
- **Don't** let global Pico.css styles style new dialogs, search inputs or headings; neutralize them with the `ft-` reset.
