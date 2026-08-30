const { McpPendingOperation } = require('../models')
const { confirmWrite } = require('../services/mcpPendingOperations')

describe('mcpTenancy', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('usuario A no confirma pendiente de usuario B', async () => {
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(null)

    await expect(confirmWrite({
      pendingOperationId: 'foreign-op',
      idUser: 1,
      persistFn: vi.fn()
    })).rejects.toThrow(/No encontramos/)
  })
})
