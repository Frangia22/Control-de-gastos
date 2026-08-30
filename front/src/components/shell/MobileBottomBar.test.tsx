import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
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

describe('MobileBottomBar', () => {
  it('renderiza 7 enlaces de navegación', () => {
    const { getAllByRole } = renderBottomBar()
    const links = getAllByRole('link')
    expect(links).toHaveLength(7)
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
