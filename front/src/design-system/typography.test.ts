import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(resolve(__dirname, path), 'utf8')

describe('typography', () => {
  it('usa la pila de fuentes del sistema: sin Ubuntu ni Google Fonts', () => {
    const css = read('../style.css')
    expect(css).not.toMatch(/fonts\.googleapis\.com/)
    expect(css).not.toMatch(/Ubuntu/)
    expect(css).toMatch(/--font-family:\s*ui-sans-serif,\s*system-ui/)
  })

  it('no precarga fuentes externas desde el HTML', () => {
    const html = read('../../index.html')
    expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com/)
  })
})
