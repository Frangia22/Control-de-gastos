const { Movement } = require('../models')
const { pendingStatusClause, paidStatusClause } = require('../helpers/movementStatus')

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
