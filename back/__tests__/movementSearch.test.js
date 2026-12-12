const { Op } = require('sequelize')
const { movementSearchClause } = require('../helpers/movementSearch')

describe('búsqueda de movimientos', () => {
  it('trata una fecha como rango del día', () => {
    const clause = movementSearchClause('2026-01-31')
    const range = clause.date[Op.between]
    expect(range[0].getDate()).toBe(31)
    expect(range[1].getDate()).toBe(31)
    expect(range[0].getMonth()).toBe(0)
  })

  it('busca el detalle por prefijo y no por cualquier parte', () => {
    expect(movementSearchClause('Alq')).toEqual({
      detail: { [Op.like]: 'Alq%' }
    })
    expect(movementSearchClause('%')).toBeNull()
  })
})
