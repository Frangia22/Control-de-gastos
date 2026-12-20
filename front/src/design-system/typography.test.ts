import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(resolve(__dirname, path), 'utf8')

describe('typography', () => {
  it('usa Geist local con respaldo del sistema: sin Ubuntu ni Google Fonts', () => {
    const css = read('../style.css')
    expect(css).not.toMatch(/fonts\.googleapis\.com/)
    expect(css).not.toMatch(/Ubuntu/)
    expect(css).toMatch(/--font-family:\s*"Geist Sans",\s*ui-sans-serif,\s*system-ui/)
  })

  it.each(['Geist-VariableFont_wght.ttf', 'Geist-Italic-VariableFont_wght.ttf'])('sirve %s desde la app', file => {
    const path = '/fonts/Geist/' + file
    expect(read('../style.css')).toContain(path)
    expect(readFileSync(resolve(__dirname, '../../public' + path)).length).toBeGreaterThan(0)
  })

  it('no precarga fuentes externas desde el HTML', () => {
    const html = read('../../index.html')
    expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com/)
  })
})
