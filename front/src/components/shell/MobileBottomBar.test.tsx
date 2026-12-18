import { cleanup, fireEvent, render } from '@testing-library/react'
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
  it('mantiene cuatro accesos frecuentes y cierra Más al elegir otro destino', () => {
    const { getAllByRole, getByRole, queryByRole } = renderBottomBar()
    expect(getAllByRole('link').map(link => link.textContent)).toEqual(['Inicio', 'Ingresos', 'Egresos', 'Ahorros'])
    fireEvent.click(getByRole('button', { name: 'Más' }))
    expect(getByRole('link', { name: 'Presupuestos' })).toHaveAttribute('href', '/budgets')
    expect(getByRole('link', { name: 'Cuenta' })).toHaveAttribute('href', '/account')
    expect(queryByRole('link', { name: 'Usuarios' })).toBeNull()
    fireEvent.click(getByRole('link', { name: 'Conexiones IA' }))
    expect(queryByRole('dialog')).toBeNull()
    expect(getByRole('button', { name: 'Más' })).toHaveAttribute('data-active', 'true')
  })

  it('incluye administración para administradores', () => {
    const { getByRole } = renderBottomBar('Admin')
    fireEvent.click(getByRole('button', { name: 'Más' }))
    expect(getByRole('link', { name: 'Usuarios' })).toHaveAttribute('href', '/users')
    expect(getByRole('link', { name: 'Configuración' })).toHaveAttribute('href', '/config')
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
