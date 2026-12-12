import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/useAuth'
import { verifyToken } from '../services/auth.js'
import { Home } from './Home'

vi.mock('../services/auth.js', () => ({
  verifyToken: vi.fn()
}))

function renderHome () {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    </AuthProvider>
  )
}

const header = () => within(screen.getByRole('banner'))
const hero = () => within(screen.getByRole('heading', { level: 1 }).closest('section') as HTMLElement)
const footer = () => within(screen.getByRole('contentinfo'))

beforeEach(() => {
  vi.mocked(verifyToken).mockReset()
  vi.mocked(verifyToken).mockResolvedValue({ message: 'User authenticado' })
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('Home without a session', () => {
  it('offers both "Iniciar sesión" and "Crear cuenta" in the navbar on every screen size', () => {
    renderHome()

    const signIn = header().getByRole('link', { name: 'Iniciar sesión' })
    const signUp = header().getByRole('link', { name: /Crear cuenta/ })
    expect(signIn).toHaveAttribute('href', '/sign-in')
    expect(signUp).toHaveAttribute('href', '/sign-up')
    // Not inside a block that is hidden on phones, where people sign up from.
    expect(signIn.closest('.hidden')).toBeNull()
  })

  it('offers the way back to sign-in next to "Comenzar gratis" in the first screen', () => {
    renderHome()

    expect(hero().getByRole('link', { name: /Comenzar gratis/ })).toHaveAttribute('href', '/sign-up')
    expect(hero().getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/sign-in')
  })

  it('keeps both options in the closing call to action and the footer', () => {
    renderHome()

    expect(screen.getByRole('link', { name: /Crear cuenta gratuita/ })).toHaveAttribute('href', '/sign-up')
    expect(screen.getByRole('link', { name: 'Ya tengo cuenta' })).toHaveAttribute('href', '/sign-in')
    expect(footer().getByRole('link', { name: 'Iniciar sesión' })).toBeTruthy()
    expect(footer().getByRole('link', { name: 'Crear cuenta' })).toBeTruthy()
  })

  it('never shows the panel button', () => {
    renderHome()

    expect(screen.queryByRole('link', { name: /Ir al panel/ })).toBeNull()
  })
})

describe('Home with a session', () => {
  beforeEach(() => {
    localStorage.setItem('token', 'valid')
    localStorage.setItem('username', 'ana')
  })

  it('shows no sign-in or sign-up button anywhere', () => {
    renderHome()

    for (const name of [/Iniciar sesión/, /Crear cuenta/, /Comenzar gratis/, /Ya tengo cuenta/]) {
      expect(screen.queryByRole('link', { name })).toBeNull()
    }
  })

  it('takes the user to the dashboard from the navbar, the first screen and the footer', () => {
    renderHome()

    for (const scope of [header(), hero(), footer()]) {
      expect(scope.getByRole('link', { name: /Ir al panel/ })).toHaveAttribute('href', '/dashboard')
    }
  })

  it('drops the "create your account" closing section, which makes no sense for someone already in', () => {
    renderHome()

    expect(screen.queryByRole('heading', { name: '¿Listo para ordenar tus finanzas?' })).toBeNull()
  })

  it('keeps the rest of the page', () => {
    renderHome()

    expect(hero().getByRole('link', { name: 'Ver cómo funciona' })).toHaveAttribute('href', '#how-it-works')
    expect(screen.getByRole('heading', { name: 'Empieza en 3 simples pasos' })).toBeTruthy()
  })

  it('goes back to the sign-in options when the session turns out to be over', async () => {
    vi.mocked(verifyToken).mockResolvedValue({ error: 'Token expirado' })
    renderHome()

    await waitFor(() => expect(header().getByRole('link', { name: 'Iniciar sesión' })).toBeTruthy())
    expect(screen.queryByRole('link', { name: /Ir al panel/ })).toBeNull()
  })
})
