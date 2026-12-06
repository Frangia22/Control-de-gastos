import { cleanup, render } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { MobileBottomBar } from './MobileBottomBar'
import { AuthContext } from '../../context/useAuth'

function renderBottomBar (rol = 'User') {
  return render(
    <AuthContext.Provider value={{
      user: { username: 'test', rol, permissions: '' },
      token: 't',
      login: () => {},
      logout: async () => {},
      verifyExpirationToken: async () => {}
    }}
    >
      <MemoryRouter initialEntries={['/dashboard']}>
        <MobileBottomBar />
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

afterEach(cleanup)

describe('MobileBottomBar', () => {
  it('renderiza 7 enlaces de navegación', () => {
    const { getAllByRole } = renderBottomBar()
    const links = getAllByRole('link')
    expect(links).toHaveLength(7)
  })

  it('cada rótulo visible entra en un ancho de 7 columnas (≤ 8 caracteres) y no se pisan', () => {
    const { getAllByRole } = renderBottomBar()
    for (const link of getAllByRole('link')) {
      const visible = (link.textContent ?? '').trim()
      expect(visible.length).toBeLessThanOrEqual(8)
      const label = link.querySelector('span:not(:first-child)') as HTMLElement
      expect(label.className).toContain('max-w-full')
      expect(label.className).toContain('truncate')
    }
  })

  it('mantiene el nombre accesible completo aunque el rótulo visible sea corto', () => {
    const { getByRole } = renderBottomBar()
    expect(getByRole('link', { name: 'Presupuestos' })).toHaveTextContent('Presup.')
    expect(getByRole('link', { name: 'Conexiones IA' })).toHaveTextContent('IA')
  })

  it('marca dashboard como página actual', () => {
    const { getAllByRole } = renderBottomBar()
    const active = getAllByRole('link').find((el) => el.getAttribute('aria-current') === 'page')
    expect(active).toBeTruthy()
    expect(active).toHaveAttribute('href', '/dashboard')
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = renderBottomBar()
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
