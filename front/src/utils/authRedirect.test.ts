import { describe, it, expect, vi, beforeEach } from 'vitest'
import { buildPostLoginRedirect } from './authRedirect'

describe('buildPostLoginRedirect', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { href: '' }
    })
  })

  it('redirige a URL absoluta next con access_token', () => {
    const navigate = vi.fn()
    const next = encodeURIComponent('http://localhost:4001/v1/mcp/oauth/authorize?client_id=cursor-desktop')

    buildPostLoginRedirect(next, 'jwt-abc', navigate)

    expect(window.location.href).toContain('access_token=jwt-abc')
    expect(window.location.href).toContain('oauth/authorize')
    expect(navigate).not.toHaveBeenCalled()
  })

  it('navega al dashboard sin next', () => {
    const navigate = vi.fn()
    buildPostLoginRedirect(null, 'jwt-abc', navigate)
    expect(navigate).toHaveBeenCalledWith('/dashboard')
  })

  it('navega a ruta relativa next', () => {
    const navigate = vi.fn()
    buildPostLoginRedirect('/ai-connections', 'jwt-abc', navigate)
    expect(navigate).toHaveBeenCalledWith('/ai-connections')
  })
})
