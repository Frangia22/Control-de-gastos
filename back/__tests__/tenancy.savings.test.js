const { belongsToUser } = require('../helpers/walletOwnership')

describe('tenancy.savings', () => {
  it('usuario A no accede wallet de usuario B', () => {
    expect(belongsToUser({ idUser: 2 }, 1)).toBe(false)
  })

  it('usuario accede su propia wallet', () => {
    expect(belongsToUser({ idUser: 1 }, 1)).toBe(true)
  })
})
