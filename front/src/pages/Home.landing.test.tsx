import { cleanup, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/useAuth'
import { Home } from './Home'

vi.mock('../services/auth.js', () => ({
  verifyToken: vi.fn()
}))

const CURRENT_FEATURES = ['Multi-moneda', 'Ahorros', 'Presupuestos', 'MCP', 'Ingreso con huella', 'Tema']

afterEach(() => {
  cleanup()
  localStorage.clear()
})

function renderHome () {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    </AuthProvider>
  )
}

describe('Home landing', () => {
  it('presenta una pregunta concreta y separa las funciones del encabezado', () => {
    renderHome()
    const hero = screen.getByRole('heading', { level: 1 }).closest('section')

    expect(hero).toHaveTextContent('¿Cuánto te queda este mes?')
    for (const name of CURRENT_FEATURES) {
      expect(hero?.contains(screen.getByRole('heading', { name }))).toBe(false)
      expect(screen.getByRole('heading', { name })).toBeTruthy()
    }
  })

  it('muestra el título y las funciones sin depender de una animación', () => {
    renderHome()

    expect(screen.getByRole('heading', { level: 1 }).parentElement?.className ?? '').not.toMatch(/\bopacity-0\b/)

    for (const name of CURRENT_FEATURES) {
      const card = screen.getByRole('heading', { name }).closest('.ft-reveal')
      expect(card).not.toBeNull()
      expect(card?.className ?? '').not.toMatch(/\bopacity-0\b/)
    }
  })

  it('revela también los pasos, la vista previa y el cierre', () => {
    renderHome()

    for (const name of ['Empieza en 3 simples pasos', '¿Listo para ordenar tus finanzas?']) {
      expect(screen.getByRole('heading', { name }).closest('.ft-reveal-block')).not.toBeNull()
    }
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' }).closest('.ft-reveal-block')).not.toBeNull()
    expect(screen.getByRole('img', { name: /versión escritorio/i }).closest('section')).not.toBeNull()
    expect(screen.getByRole('img', { name: /versión móvil/i }).closest('.ft-reveal-block')).not.toBeNull()
  })

  it('revela al entrar en pantalla solo si el navegador lo soporta y la persona no pidió menos movimiento', () => {
    const css = readFileSync(join(process.cwd(), 'src/pages/homeReveal.css'), 'utf8')
    const gate = css.indexOf('@supports ((animation-timeline: view()) and (animation-range: entry))')
    const rule = css.slice(css.indexOf('.ft-reveal'))

    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)/)
    expect(gate).toBeGreaterThan(-1)
    expect(css.indexOf('.ft-reveal')).toBeGreaterThan(gate)
    expect(rule.indexOf('animation:')).toBeGreaterThan(-1)
    expect(rule.indexOf('animation-timeline: view()')).toBeGreaterThan(rule.indexOf('animation:'))
    expect(rule).toMatch(/animation-range:\s*entry 0% cover /)
    const block = css.slice(css.indexOf('.ft-reveal-block'))
    expect(block).toMatch(/animation-range:\s*entry 0% cover 70%/)
    expect(css).not.toMatch(/opacity:\s*0;|scroll-timeline-polyfill/)
  })
})
