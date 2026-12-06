import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MemoryRouter } from 'react-router-dom'
import Account from './Account'
import { ThemeContext } from '../theme/useTheme'

vi.mock('../hooks/useAccountProfile', () => ({
  useAccountProfile: vi.fn()
}))

vi.mock('../hooks/useDashboardPreferences', () => ({
  useDashboardPreferences: vi.fn()
}))

vi.mock('../services/users', () => ({
  updateDataUser: vi.fn()
}))

import { useAccountProfile } from '../hooks/useAccountProfile'
import { useDashboardPreferences } from '../hooks/useDashboardPreferences'

const themeValue = {
  preference: 'system' as const,
  resolvedTheme: 'light' as const,
  setThemePreference: vi.fn()
}

function renderPage () {
  return render(
    <ThemeContext.Provider value={themeValue}>
      <MemoryRouter>
        <Account />
      </MemoryRouter>
    </ThemeContext.Provider>
  )
}

describe('Account page', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    themeValue.setThemePreference.mockClear()
    vi.mocked(useAccountProfile).mockReturnValue({
      userData: {
        firstname: 'Fran',
        lastname: 'Test',
        username: 'fran',
        email: 'fran@test.com'
      },
      loading: false,
      error: '',
      reload: vi.fn()
    })
    vi.mocked(useDashboardPreferences).mockReturnValue({
      showSavingsTotal: false,
      savingsTotalArs: null,
      conversionWarning: '',
      loading: false,
      toggleSavingsTotal: vi.fn(),
      refreshSavingsTotal: vi.fn()
    })
  })

  it('permite cambiar preferencia de tema', async () => {
    renderPage()
    expect(await screen.findByLabelText('Oscuro')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Oscuro'))
    expect(themeValue.setThemePreference).toHaveBeenCalledWith('dark')
  })

  it('usa la cabecera de página común: un único h1 a la izquierda con descripción', async () => {
    renderPage()
    const title = await screen.findByRole('heading', { level: 1, name: 'Mi cuenta' })
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(title.className).not.toContain('text-center')
    expect(screen.getByText(/tus datos, el tema y las preferencias/i)).toBeInTheDocument()
  })

  it('muestra preferencia de dashboard', async () => {
    renderPage()
    expect(await screen.findByRole('checkbox', { name: /Mostrar total ahorrado en el dashboard/i })).toBeInTheDocument()
  })

  it('muestra error de carga del perfil', async () => {
    vi.mocked(useAccountProfile).mockReturnValue({
      userData: null,
      loading: false,
      error: 'No hay sesión activa.',
      reload: vi.fn()
    })
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('No hay sesión activa.')
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = renderPage()
    await screen.findByDisplayValue('Fran')
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
