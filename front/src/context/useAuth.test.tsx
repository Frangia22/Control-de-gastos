import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { useContext } from 'react'

const verifyToken = vi.fn()
vi.mock('../services/auth.js', () => ({ verifyToken: (...args: unknown[]) => verifyToken(...args) }))

import { AuthContext, AuthProvider } from './useAuth'

type Auth = { token: string | null, verifyExpirationToken: (token: string) => Promise<boolean> }
let auth: Auth

function Probe () {
  auth = useContext(AuthContext) as Auth
  return null
}

const mount = () => render(<AuthProvider><Probe /></AuthProvider>)

describe('verifyExpirationToken', () => {
  beforeEach(() => {
    verifyToken.mockReset()
    window.localStorage.clear()
    window.localStorage.setItem('token', 'abc')
    window.localStorage.setItem('username', 'ana')
  })
  afterEach(cleanup)

  const check = async () => {
    let result: boolean | undefined
    await act(async () => { result = await auth.verifyExpirationToken('abc') })
    return result
  }

  it('keeps the session when the token is valid', async () => {
    verifyToken.mockResolvedValue({ message: 'User authenticado' })
    mount()

    expect(await check()).toBe(true)
    expect(auth.token).toBe('abc')
  })

  it('ends the session when the token expired', async () => {
    verifyToken.mockResolvedValue({ error: 'Token expirado' })
    mount()

    expect(await check()).toBe(false)
    expect(auth.token).toBeNull()
    expect(window.localStorage.getItem('token')).toBeNull()
  })

  it('ends the session right away when the server no longer accepts the token (disabled or deleted account)', async () => {
    verifyToken.mockResolvedValue({ error: 'Token invalido' })
    mount()

    expect(await check()).toBe(false)
    expect(auth.token).toBeNull()
    expect(window.localStorage.getItem('token')).toBeNull()
    expect(window.localStorage.getItem('username')).toBeNull()
  })

  it('keeps the session when the server is down: that is not a rejected account', async () => {
    verifyToken.mockResolvedValue({ error: 'Servicio no disponible' })
    mount()

    expect(await check()).toBe(true)
    expect(auth.token).toBe('abc')
  })

  it('keeps the session when the request itself fails', async () => {
    verifyToken.mockRejectedValue(new Error('network down'))
    mount()

    expect(await check()).toBe(true)
    expect(auth.token).toBe('abc')
  })

  it('does not end a newer session: the answer belongs to an older token', async () => {
    verifyToken.mockResolvedValue({ error: 'Token invalido' })
    mount()
    window.localStorage.setItem('token', 'newer')

    expect(await check()).toBe(false)
    expect(window.localStorage.getItem('token')).toBe('newer')
  })
})
