const { parseStoredJson } = require('../helpers/parseStoredJson')

describe('parseStoredJson', () => {
  it('devuelve el objeto cuando el valor ya está parseado', () => {
    const value = { amount: 10 }
    expect(parseStoredJson(value)).toEqual({ ok: true, value })
  })

  it('parsea texto JSON', () => {
    expect(parseStoredJson('{"amount":10,"detail":"Pan"}')).toEqual({
      ok: true,
      value: { amount: 10, detail: 'Pan' }
    })
  })

  it('rechaza texto que no es JSON', () => {
    expect(parseStoredJson('{no')).toEqual({ ok: false })
  })

  it('trata null como valor vacío válido', () => {
    expect(parseStoredJson(null)).toEqual({ ok: true, value: null })
  })
})
