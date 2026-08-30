import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MemoryRouter } from 'react-router-dom'
import Account from './Account'
import { ThemeContext } from '../theme/useTheme'

vi.mock('../hooks/useUser', () => ({
  useUser: vi.fn()
}))

vi.mock('../hooks/useDashboardPreferences', () => ({
  useDashboardPreferences: vi.fn()
}))

vi.mock('../services/users', () => ({
  updateDataUser: vi.fn()
}))

import { useUser } from '../hooks/useUser'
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
  beforeEach(() => {
    themeValue.setThemePreference.mockClear()
    vi.mocked(useUser).mockReturnValue({
      dataUser: vi.fn(),
      userData: {
        firstname: 'Fran',
        lastname: 'Test',
        username: 'fran',
        email: 'fran@test.com'
      },
      loading: false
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

  it('permite cambiar preferencia de tema', () => {
    renderPage()
    fireEvent.click(screen.getByLabelText('Oscuro'))
    expect(themeValue.setThemePreference).toHaveBeenCalledWith('dark')
  })

  it('muestra preferencia de dashboard', () => {
    renderPage()
    expect(screen.getByRole('checkbox', { name: /Mostrar total ahorrado en el dashboard/i })).toBeInTheDocument()
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = renderPage()
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
