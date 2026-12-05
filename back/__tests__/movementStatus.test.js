const { Movement } = require('../models')
const { pendingStatusClause, paidStatusClause, paymentStatusOf, paymentStatusText } = require('../helpers/movementStatus')

function sqlFor (clause) {
  const generator = Movement.sequelize.getQueryInterface().queryGenerator
  return generator.selectQuery('Movements', { attributes: ['id'], where: clause }, Movement)
}

describe('movement status clauses', () => {
  it('pendiente compara el texto guardado y no usa un booleano', () => {
    const sql = sqlFor(pendingStatusClause())
    expect(sql).toContain("IN ('Pendiente', 'No pagado', '0', 'false')")
    expect(sql).not.toMatch(/status` = (false|0)/)
  })

  it('pagado compara el texto guardado y no usa un booleano', () => {
    const sql = sqlFor(paidStatusClause())
    expect(sql).toContain("IN ('Pagado', '1', 'true')")
    expect(sql).not.toMatch(/status` = (true|1)/)
  })
})

describe('paymentStatusOf', () => {
  it.each(['Pagado', ' pagado ', '1', 'true', true, 1])('lee %j como pagado', (value) => {
    expect(paymentStatusOf(value)).toBe(true)
  })

  it.each(['Pendiente', 'No pagado', '0', 'false', false, 0])('lee %j como pendiente', (value) => {
    expect(paymentStatusOf(value)).toBe(false)
  })

  it.each([null, undefined, '', 'otro', 2])('no adivina %j', (value) => {
    expect(paymentStatusOf(value)).toBeNull()
  })
})

describe('paymentStatusText', () => {
  it('escribe el mismo texto que la web', () => {
    expect(paymentStatusText(true)).toBe('Pagado')
    expect(paymentStatusText(false)).toBe('Pendiente')
  })

  it('el texto que escribe vuelve a leerse como el mismo estado', () => {
    expect(paymentStatusOf(paymentStatusText(true))).toBe(true)
    expect(paymentStatusOf(paymentStatusText(false))).toBe(false)
  })
})
