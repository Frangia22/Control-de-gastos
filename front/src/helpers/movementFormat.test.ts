import { describe, expect, it } from 'vitest'
import { dayLabel, formatMoney, groupByDay } from './movementFormat'

const norm = (value: string) => value.replace(/ /g, ' ')

describe('formatMoney', () => {
  it('formatea en es-AR con símbolo, miles con punto y decimales con coma', () => {
    expect(norm(formatMoney(29118))).toBe('$ 29.118,00')
    expect(norm(formatMoney('15000.5'))).toBe('$ 15.000,50')
  })

  it('respeta la moneda del movimiento en lugar de asumir pesos', () => {
    expect(norm(formatMoney(1000, 'USD'))).toBe('US$ 1.000,00')
    expect(norm(formatMoney(1000, 'EUR'))).toBe('€ 1.000,00')
  })

  it('agrega un signo explícito: − para egresos y + para ingresos', () => {
    expect(norm(formatMoney(29118, 'ARS', 'expense'))).toBe('−$ 29.118,00')
    expect(norm(formatMoney(15000, 'ARS', 'income'))).toBe('+$ 15.000,00')
  })

  it('con la opción whole muestra pesos enteros sin tocar el resto de las monedas', () => {
    expect(norm(formatMoney(29118.4, 'ARS', undefined, { whole: true }))).toBe('$ 29.118')
    expect(norm(formatMoney(-500, 'ARS', undefined, { whole: true }))).toBe('−$ 500')
    expect(norm(formatMoney(1000.5, 'USD', undefined, { whole: true }))).toBe('US$ 1.000,50')
  })

  it('con un valor no numérico devuelve el texto tal cual y nunca NaN', () => {
    expect(formatMoney('abc')).toBe('abc')
    expect(formatMoney(null)).toBe('')
    expect(formatMoney(undefined)).toBe('')
  })

  it('con una moneda desconocida cae a pesos', () => {
    expect(norm(formatMoney(10, 'XXX1'))).toBe('$ 10,00')
  })
})

describe('dayLabel', () => {
  const today = new Date(2026, 7, 15)

  it('dice Hoy y Ayer, y el resto como día y mes abreviado', () => {
    expect(dayLabel('2026-08-15', today)).toBe('Hoy')
    expect(dayLabel('2026-08-14', today)).toBe('Ayer')
    expect(dayLabel('2026-08-03', today)).toBe('3 ago')
  })

  it('agrega el año cuando no es el actual', () => {
    expect(dayLabel('2025-12-31', today)).toBe('31 dic 2025')
  })

  it('acepta fechas ISO con hora sin correrse de día por zona horaria', () => {
    expect(dayLabel('2026-08-14T00:00:00.000Z', today)).toBe('Ayer')
  })

  it('con una fecha inválida devuelve «Sin fecha»', () => {
    expect(dayLabel('', today)).toBe('Sin fecha')
    expect(dayLabel('nope', today)).toBe('Sin fecha')
  })
})

describe('groupByDay', () => {
  const today = new Date(2026, 7, 15)

  it('agrupa filas consecutivas del mismo día conservando el orden', () => {
    const rows = [
      { id: 1, date: '2026-08-15' },
      { id: 2, date: '2026-08-15' },
      { id: 3, date: '2026-08-14' }
    ]
    const groups = groupByDay(rows, today)
    expect(groups.map((g) => g.label)).toEqual(['Hoy', 'Ayer'])
    expect(groups[0].items.map((r) => r.id)).toEqual([1, 2])
    expect(groups[1].items.map((r) => r.id)).toEqual([3])
  })

  it('devuelve una lista vacía sin filas', () => {
    expect(groupByDay([], today)).toEqual([])
  })
})
