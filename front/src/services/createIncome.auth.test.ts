import { afterEach, describe, expect, it, vi } from 'vitest'
import { createIncome } from './movements'
import { getAllPayments } from './wayToPay'
import { deletePermission } from './rolsAndPermissions'

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('llamadas que pasan a exigir sesión', () => {
  it('createIncome manda Authorization', async () => {
    window.localStorage.setItem('token', 'abc')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ({ ok: true }) }))

    await createIncome({ amount: 10 })

    const [, options] = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(options.method).toBe('POST')
    expect(options.headers.Authorization).toBe('Bearer abc')
  })

  it('medios de pago y el borrado de permisos mandan Authorization', async () => {
    window.localStorage.setItem('token', 'abc')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ([]) }))

    await getAllPayments()
    await deletePermission({ idRol: 1, idPermission: 2 })

    const calls = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls
    expect(String(calls[0][0])).toContain('way-to-pay')
    expect(calls[0][1].headers.Authorization).toBe('Bearer abc')
    expect(String(calls[1][0])).toContain('rols/1/permissions/2')
    expect(calls[1][1].method).toBe('DELETE')
    expect(calls[1][1].headers.Authorization).toBe('Bearer abc')
  })
})
