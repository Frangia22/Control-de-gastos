import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { ThemeContext } from '../../theme/useTheme'
import { MobileTopBar } from './MobileTopBar'
import { Sidebar } from './Sidebar'

vi.mock('../../context/useAuth', async () => ({
  AuthContext: (await import('react')).createContext({ user: { username: 'Ana' } })
}))

afterEach(cleanup)

it.each([MobileTopBar, Sidebar])('switches from the resolved system theme in %s', Bar => {
  const setThemePreference = vi.fn()
  const view = (resolvedTheme: 'light' | 'dark') => (
    <MemoryRouter>
      <ThemeContext.Provider value={{ preference: 'system', resolvedTheme, setThemePreference }}>
        <Bar />
      </ThemeContext.Provider>
    </MemoryRouter>
  )
  const { rerender } = render(view('light'))
  fireEvent.click(screen.getByRole('button', { name: 'Activar modo oscuro' }))
  expect(setThemePreference).toHaveBeenCalledWith('dark')
  rerender(view('dark'))
  if (Bar === Sidebar) fireEvent.click(screen.getByRole('button', { name: 'Colapsar menú' }))
  fireEvent.click(screen.getByRole('button', { name: 'Activar modo claro' }))
  expect(setThemePreference).toHaveBeenLastCalledWith('light')
})
