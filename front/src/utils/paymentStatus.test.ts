import { describe, expect, it } from 'vitest'
import { normalizePaymentStatus } from './paymentStatus'

describe('normalizePaymentStatus', () => {
  it.each(['Pagado', 'pagado', ' Pagado ', '1', 'true', true, 1])('lee %j como pagado', (value) => {
    expect(normalizePaymentStatus(value)).toBe(true)
  })

  it.each(['Pendiente', 'No pagado', 'no pagado', '0', 'false', false, 0])('lee %j como por pagar', (value) => {
    expect(normalizePaymentStatus(value)).toBe(false)
  })

  it.each([null, undefined, '', 'otro', {}, 2])('no adivina %j', (value) => {
    expect(normalizePaymentStatus(value)).toBeUndefined()
  })
})
