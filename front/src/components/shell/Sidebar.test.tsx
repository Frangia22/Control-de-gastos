import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { ThemeContext } from '../../theme/useTheme'
import { Sidebar } from './Sidebar'

vi.mock('../../context/useAuth', async () => ({
  AuthContext: (await import('react')).createContext({ user: { username: 'Ana' } })
}))

it('keeps navigation and logout accessible when collapsed', () => {
  render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <ThemeContext.Provider value={{ preference: 'system', resolvedTheme: 'light', setThemePreference: vi.fn() }}>
        <Sidebar />
      </ThemeContext.Provider>
    </MemoryRouter>
  )
  expect(screen.getByRole('list', { name: 'Finanzas' }).contains(screen.getByRole('link', { name: 'Ingresos' }))).toBe(true)
  expect(screen.getByRole('list', { name: 'Personal' }).contains(screen.getByRole('link', { name: 'Cuenta' }))).toBe(true)
  expect(screen.queryByRole('list', { name: 'Administración' })).toBeNull()
  const toggle = screen.getByRole('button', { name: 'Colapsar menú' })
  fireEvent.click(toggle)
  expect(toggle.getAttribute('aria-expanded')).toBe('false')
  expect(screen.getByRole('link', { name: 'Inicio' }).title).toBe('Inicio')
  expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeTruthy()
})
