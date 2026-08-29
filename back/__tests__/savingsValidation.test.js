const { validateLinkMonthlyFlow } = require('../helpers/savingsValidation')

describe('validateLinkMonthlyFlow (RF-10)', () => {
  it('no exige categoría si linkMonthlyFlow es false', () => {
    expect(() => validateLinkMonthlyFlow({ linkMonthlyFlow: false })).not.toThrow()
  })

  it('rechaza vinculación sin categoría', () => {
    expect(() => validateLinkMonthlyFlow({
      linkMonthlyFlow: true,
      idWayToPay: 1
    })).toThrow(/categoría es obligatoria/)
  })

  it('rechaza vinculación sin forma de pago', () => {
    expect(() => validateLinkMonthlyFlow({
      linkMonthlyFlow: true,
      idCategory: 3
    })).toThrow(/forma de pago es obligatoria/)
  })

  it('acepta vinculación con categoría y forma de pago', () => {
    expect(() => validateLinkMonthlyFlow({
      linkMonthlyFlow: true,
      idCategory: 3,
      idWayToPay: 1
    })).not.toThrow()
  })
})
