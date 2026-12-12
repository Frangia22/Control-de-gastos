const { validateMovementData } = vi.hoisted(() => ({
  validateMovementData: vi.fn()
}))

vi.mock('../helpers/validations', () => ({
  validateMovementData
}))

const { Movement } = require('../models')

describe('movements sourceChannel', () => {
  let movementsService

  beforeEach(() => {
    vi.resetModules()
    validateMovementData.mockResolvedValue({})
    movementsService = require('../services/movements')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('persiste sourceChannel mcp cuando se indica', async () => {
    vi.spyOn(Movement, 'create').mockResolvedValue({ id: 1, sourceChannel: 'mcp' })

    await movementsService.createMovement({
      date: new Date(),
      detail: 'Test MCP',
      amount: '12000',
      currencyCode: 'ARS',
      idUser: 7,
      idMovementType: 2,
      idWayToPay: 1,
      idCategory: 1,
      status: true,
      sourceChannel: 'mcp'
    }, 7)

    expect(Movement.create).toHaveBeenCalledWith(expect.objectContaining({
      sourceChannel: 'mcp'
    }))
  })
})
