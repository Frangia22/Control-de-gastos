import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { axe } from 'vitest-axe'
import { Forbidden } from './Forbidden'
import { NotFound } from './NotFound'

afterEach(cleanup)

const wrap = (node: React.ReactNode) => render(<MemoryRouter>{node}</MemoryRouter>)

describe.each([
  ['Forbidden', <Forbidden key='f' />, 'Acceso denegado', 'Error 403'],
  ['NotFound', <NotFound key='n' />, 'Página no encontrada', 'Error 404']
])('%s', (_name, node, title, code) => {
  it('tiene un único h1, el código de error en texto y una salida al inicio', () => {
    wrap(node)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(screen.getByText(code)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
  })

  it('vive en un main y sin degradados, desenfoques ni colores fijos de tema oscuro', () => {
    const { container } = wrap(node)
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(container.innerHTML).not.toMatch(/bg-slate-9|bg-gradient|bg-clip-text|blur-3xl|text-slate-50/)
  })

  it('no muestra candados ni íconos de seguridad', () => {
    const { container } = wrap(node)
    expect(container.querySelector('svg')).toBeNull()
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = wrap(node)
    expect(await axe(container)).toHaveNoViolations()
  })
})
