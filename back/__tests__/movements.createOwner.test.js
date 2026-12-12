const { validateMovementData } = vi.hoisted(() => ({
  validateMovementData: vi.fn()
}))

vi.mock('../helpers/validations', () => ({
  validateMovementData
}))

const { Movement } = require('../models')

describe('alta de movimientos', () => {
  let movementsService

  beforeEach(() => {
    vi.resetModules()
    validateMovementData.mockResolvedValue({})
    movementsService = require('../services/movements')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('ignora idUser del body y persiste el usuario autenticado', async () => {
    vi.spyOn(Movement, 'create').mockResolvedValue({ id: 1 })

    await movementsService.createMovement({
      date: '2026-12-01',
      detail: 'Sueldo',
      amount: '1000',
      currencyCode: 'ARS',
      idUser: 99,
      idMovementType: 1,
      idWayToPay: 1,
      idCategory: 1,
      status: true
    }, 7)

    expect(Movement.create).toHaveBeenCalledWith(expect.objectContaining({ idUser: 7 }))
    const payload = Movement.create.mock.calls[0][0]
    expect(payload.idUser).not.toBe(99)
  })
})
