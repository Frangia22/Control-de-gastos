const { Movement } = require('../models')
const savingsService = require('../services/savings')
const conversionContext = require('../helpers/conversionContext')

const mockReq = { mcpUser: { idUser: 7 } }

describe('mcpReads', () => {
  let mcpReads

  beforeEach(() => {
    vi.resetModules()
    mcpReads = require('../services/mcpReads')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('listMovements limita a 20 y marca truncated', async () => {
    vi.spyOn(Movement, 'count').mockResolvedValue(25)
    vi.spyOn(Movement, 'findAll').mockResolvedValue([
      {
        idMovementType: 2,
        amount: 100,
        currencyCode: 'ARS',
        date: new Date(),
        detail: 'Test',
        Category: { name: 'Comida' }
      }
    ])

    const result = await mcpReads.listMovements(mockReq)
    expect(result.items).toHaveLength(1)
    expect(result.truncated).toBe(true)
  })

  it('getMonthlySummary falla sin cotización', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({ ok: false })
    const result = await mcpReads.getMonthlySummary(mockReq)
    expect(result.error).toBe('CONVERSION_UNAVAILABLE')
    expect(result.totalsArs).toBeUndefined()
  })

  it('getSavingsTotal ignora preferencia dashboard', async () => {
    vi.spyOn(savingsService, 'getSavingsTotal').mockResolvedValue({
      conversionStatus: 'ok',
      savingsTotalArs: 0,
      walletsCount: 0
    })

    const result = await mcpReads.getSavingsTotalMcp(mockReq)
    expect(result.savingsTotalArs).toBe(0)
    expect(result.conversionStatus).toBe('ok')
  })
})
