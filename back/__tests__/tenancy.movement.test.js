const { getAuthenticatedUserId } = require('../helpers/tenant')
const { belongsToUser } = require('../helpers/movementOwnership')

describe('tenancy — movimientos', () => {
  it('usuario A no accede movimiento de usuario B', () => {
    const movementUserB = { idUser: 2 }
    expect(belongsToUser(movementUserB, 1)).toBe(false)
  })

  it('usuario accede su propio movimiento', () => {
    const movementUserA = { idUser: 1 }
    expect(belongsToUser(movementUserA, 1)).toBe(true)
  })

  it('getAuthenticatedUserId lanza 401 sin token válido', () => {
    expect(() => getAuthenticatedUserId({})).toThrow('Unauthorized')
    try {
      getAuthenticatedUserId({ user: {} })
    } catch (error) {
      expect(error.statusCode).toBe(401)
    }
  })

  it('getAuthenticatedUserId extrae idUser del JWT decodificado', () => {
    const req = { user: { idUser: 42, username: 'test' } }
    expect(getAuthenticatedUserId(req)).toBe(42)
  })
})
