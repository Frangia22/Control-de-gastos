import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import AiOAuthConsent from './AiOAuthConsent'
import { AuthContext } from '../context/useAuth'

const authValue = {
  user: { username: 'test', rol: 'User', permissions: '' },
  token: 'jwt-test',
  login: vi.fn(),
  logout: vi.fn(),
  verifyExpirationToken: async () => {}
}

function renderPage () {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={['/ai-connections/consent?client_id=cursor&redirect_uri=http://x&state=s&code_challenge=c']}>
        <AiOAuthConsent />
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('AiOAuthConsent', () => {
  it('nombra al cliente y muestra una única cabecera de página', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1, name: 'Autorizar asistente' })).toBeInTheDocument()
    expect(screen.getByText(/«cursor»/)).toBeInTheDocument()
  })

  it('al denegar lo indica en el botón y bloquea ambos mientras espera', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Denegar' }))
    expect(await screen.findByRole('button', { name: 'Denegando…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Autorizar' })).toBeDisabled()
  })

  it('si falla muestra el error y permite volver a intentar', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false, json: () => Promise.resolve({ message: 'Sesión vencida.' }) })))
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Autorizar' }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Sesión vencida.'))
    expect(screen.getByRole('button', { name: 'Autorizar' })).toBeEnabled()
  })
})
