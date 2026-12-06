import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { axe } from 'vitest-axe'
import { AuthShell } from './AuthShell'

afterEach(cleanup)

function renderShell () {
  return render(
    <MemoryRouter>
      <AuthShell><h1>Iniciar sesión</h1></AuthShell>
    </MemoryRouter>
  )
}

describe('AuthShell', () => {
  it('envuelve el formulario en un main y enlaza el nombre del producto con el inicio', () => {
    renderShell()
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { name: 'Iniciar sesión' }))
    const links = screen.getAllByRole('link', { name: /FinanceTracking/ })
    expect(links.length).toBeGreaterThan(0)
    links.forEach((link) => expect(link).toHaveAttribute('href', '/'))
  })

  it('no afirma seguridad ni custodia (compromisos de marca)', () => {
    const { container } = renderShell()
    expect(container.textContent).not.toMatch(/segur|bancari|certific|protegid|cifrad/i)
  })

  it('no fija colores de tema oscuro ni usa degradados decorativos', () => {
    const { container } = renderShell()
    expect(container.innerHTML).not.toMatch(/bg-slate-9|bg-gradient|blur-3xl|text-slate-50/)
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = renderShell()
    expect(await axe(container)).toHaveNoViolations()
  })
})
