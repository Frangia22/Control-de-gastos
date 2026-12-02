import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buildDeviceLabel,
  getBiometricConfig,
  listCredentials
} from './biometric'

describe('biometric service', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('lanza Error con el mensaje del servidor', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({
        error: 'BIOMETRIC_UNAVAILABLE',
        message: 'El ingreso con huella no está disponible en este momento.'
      })
    }))

    await expect(getBiometricConfig()).rejects.toThrow(
      'El ingreso con huella no está disponible en este momento.'
    )
  })

  it('pide las credenciales con el token de la sesión', async () => {
    localStorage.setItem('token', 'jwt-abc')
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => []
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(listCredentials()).resolves.toEqual([])
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('auth/webauthn/credentials'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer jwt-abc' })
      })
    )
  })

  it('arma la etiqueta del dispositivo y la recorta a 64 caracteres', () => {
    expect(buildDeviceLabel('Mozilla/5.0 (Linux; Android 14)')).toBe('Android')
    expect(buildDeviceLabel('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('iPhone')
    expect(buildDeviceLabel('Mozilla/5.0 (Macintosh; Intel Mac OS X)')).toBe('Mac')
    expect(buildDeviceLabel('Mozilla/5.0 (Windows NT 10.0)')).toBe('Windows')
    expect(buildDeviceLabel('x'.repeat(80), '')).toHaveLength(64)
  })
})
