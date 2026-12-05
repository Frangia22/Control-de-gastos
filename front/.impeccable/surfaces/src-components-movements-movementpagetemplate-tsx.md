---
version: 1
slug: "src-components-movements-movementpagetemplate-tsx"
primary_target: "src/components/movements/MovementPageTemplate.tsx"
related_targets: []
---

# Movements (Ingresos / Egresos)

Mode: Operate. Audience: people in Argentina logging money one-handed on a phone (see PRODUCT.md). Task: record a movement fast and trust the result.

## Direction contract

THESIS: A ledger, not a dashboard of icon tiles: the amount is the protagonist and every figure is exact, signed and unambiguous. Refuses the two-card icon-plus-number summary and decorative "security" cues.
OWN-WORLD: Existing teal + slate tokens, 12px radii, border-only elevation, system sans with tabular numerals. Teal marks actions; red and green mean only expense and income; status is always text.
STORY: The user sees the period total, finds a movement by day, adds one in a few taps, and knows exactly what a destructive action will remove before confirming.
FIRST VIEWPORT: Title, then one summary block (period total large, movement count secondary), then the day-grouped ledger; the primary add action is anchored above the bottom bar in the thumb zone.
FORM: Evolve the established world (extend, no concept roll); ledger rows with date headers and signed right-aligned amounts. seed: none (pinned) — "Sí, confirmo las cuatro, implementá".
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
