const { McpPendingOperation } = require('../models')
const { confirmWrite } = require('../services/mcpPendingOperations')

// Stands in for the row lock: transactions run one after the other, the way two
// confirmations of the same operation do once the row is locked FOR UPDATE.
const serializeTransactions = () => {
  let tail = Promise.resolve()
  vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation((work) => {
    const run = tail.then(() => work({ LOCK: { UPDATE: 'UPDATE' } }))
    tail = run.catch(() => {})
    return run
  })
}

const sharedPendingRow = (overrides = {}) => {
  const row = {
    id: 'op-1',
    idUser: 7,
    status: 'pending',
    operationType: 'expense',
    expiresAt: new Date(Date.now() + 60_000),
    payload: JSON.stringify({ amount: 100 }),
    resultRef: null,
    update: vi.fn(async (values) => { Object.assign(row, values) }),
    reload: vi.fn(async () => row),
    ...overrides
  }
  return row
}

describe('confirmWrite under concurrency', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('saves the operation once when it is confirmed twice at the same time', async () => {
    serializeTransactions()
    const row = sharedPendingRow()
    vi.spyOn(McpPendingOperation, 'findOne').mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
      return row
    })
    const persistFn = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
      return { entity: 'movement', id: 42, message: 'ok' }
    })

    const [first, second] = await Promise.all([
      confirmWrite({ pendingOperationId: 'op-1', idUser: 7, persistFn }),
      confirmWrite({ pendingOperationId: 'op-1', idUser: 7, persistFn })
    ])

    expect(persistFn).toHaveBeenCalledOnce()
    expect([first.status, second.status].sort()).toEqual(['already_confirmed', 'confirmed'])
    expect(second.id).toBe(42)
  })

  it('reads the operation with a row lock and marks it confirmed in the same transaction', async () => {
    serializeTransactions()
    const row = sharedPendingRow()
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(row)

    await confirmWrite({
      pendingOperationId: 'op-1',
      idUser: 7,
      persistFn: async () => ({ entity: 'movement', id: 5, message: 'ok' })
    })

    const [{ transaction, lock }] = McpPendingOperation.findOne.mock.calls[0]
    expect(lock).toBe('UPDATE')
    expect(transaction).toBeTruthy()
    expect(row.update).toHaveBeenCalledWith(expect.objectContaining({ status: 'confirmed' }), { transaction })
  })

  it('leaves the operation pending when saving it fails, so it can be retried', async () => {
    serializeTransactions()
    const row = sharedPendingRow()
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(row)

    await expect(confirmWrite({
      pendingOperationId: 'op-1',
      idUser: 7,
      persistFn: async () => { throw new Error('db down') }
    })).rejects.toThrow('db down')

    expect(row.status).toBe('pending')
  })

  it('still records an expired operation as expired when the answer is a 410', async () => {
    serializeTransactions()
    const row = sharedPendingRow({ expiresAt: new Date(Date.now() - 1000) })
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(row)

    await expect(confirmWrite({
      pendingOperationId: 'op-1',
      idUser: 7,
      persistFn: vi.fn()
    })).rejects.toMatchObject({ statusCode: 410 })

    expect(row.status).toBe('expired')
  })
})
