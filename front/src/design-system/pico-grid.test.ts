import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(__dirname, '../style.css'), 'utf8')

describe('Pico .grid', () => {
  it('tiene especificidad cero para que gap-* y grid-cols-* de Tailwind manden', () => {
    // A bare `.grid{grid-row-gap:var(--grid-spacing-vertical)}` (0 gap) overrides Tailwind's gap utilities.
    expect(css).not.toMatch(/(^|\})\s*\.grid\s*\{[^}]*grid-row-gap/m)
    expect(css).toMatch(/:where\(\.grid\)\s*\{[^}]*grid-row-gap/)
  })
})
