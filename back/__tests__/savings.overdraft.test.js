const { UserWallet, WalletInitialBalance, WalletTransaction, sequelize } = require('../models')
const {
  updateWalletTransaction,
  deleteWalletTransaction,
  deleteWallet
} = require('../services/savings')

const req = { user: { idUser: 7 } }
const wait = (ms = 3) => new Promise((resolve) => setTimeout(resolve, ms))

// A small in-memory wallet that behaves like the database where it matters here:
// a locked read waits for the previous transaction to finish, and a failed
// transaction undoes what it wrote.
const buildWorld = ({ initial = [], transactions = [] }) => {
  const world = { locks: [], wallet: { id: 1, idUser: 7, name: 'Ripio', destroy: vi.fn() } }
  world.rows = transactions.map((row) => ({
    idUser: 7,
    idUserWallet: 1,
    date: new Date('2026-12-01'),
    linkedMovementId: null,
    ...row,
    async update (values, options = {}) {
      const previous = { amount: this.amount, currencyCode: this.currencyCode, date: this.date, notes: this.notes }
      options.transaction?.undo.push(() => Object.assign(this, previous))
      await wait()
      Object.assign(this, values)
    }
  }))

  let tail = Promise.resolve()
  vi.spyOn(sequelize, 'transaction').mockImplementation(async (work) => {
    const transaction = { LOCK: { UPDATE: 'UPDATE' }, undo: [], release: [] }
    try {
      return await work(transaction)
    } catch (error) {
      transaction.undo.reverse().forEach((undo) => undo())
      throw error
    } finally {
      transaction.release.forEach((release) => release())
    }
  })

  vi.spyOn(UserWallet, 'findOne').mockImplementation(async (query) => {
    world.locks.push(Boolean(query.lock))
    if (query.lock) {
      const previous = tail
      let release
      tail = new Promise((resolve) => { release = resolve })
      await previous
      query.transaction.release.push(release)
    }
    await wait()
    return world.wallet
  })
  vi.spyOn(WalletInitialBalance, 'findAll').mockImplementation(async () => { await wait(); return initial })
  vi.spyOn(WalletTransaction, 'findAll').mockImplementation(async () => { await wait(); return [...world.rows] })
  vi.spyOn(WalletTransaction, 'findOne').mockImplementation(async ({ where }) => {
    await wait()
    return world.rows.find((row) => row.id === where.id) || null
  })
  vi.spyOn(WalletTransaction, 'destroy').mockImplementation(async ({ where, transaction }) => {
    const removed = world.rows.filter((row) => row.id === where.id)
    world.rows = world.rows.filter((row) => row.id !== where.id)
    transaction?.undo.push(() => { world.rows = [...world.rows, ...removed].sort((a, b) => a.id - b.id) })
  })
  // Nothing in this file may write to the real database.
  vi.spyOn(WalletInitialBalance, 'destroy').mockResolvedValue(0)
  return world
}

const balanceOf = (world, initial, code) => {
  const start = initial.filter((entry) => entry.currencyCode === code).reduce((sum, entry) => sum + entry.amount, 0)
  return world.rows.filter((row) => row.currencyCode === code)
    .reduce((sum, row) => sum + (row.type === 'deposit' ? row.amount : -row.amount), start)
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('wallet balances never go below zero through edits', () => {
  it('rejects lowering a deposit that later withdrawals depend on', async () => {
    const initial = []
    const world = buildWorld({
      initial,
      transactions: [
        { id: 1, type: 'deposit', amount: 100, currencyCode: 'ARS' },
        { id: 2, type: 'withdrawal', amount: 90, currencyCode: 'ARS' }
      ]
    })

    await expect(updateWalletTransaction(req, 1, { amount: 10 })).rejects.toMatchObject({ statusCode: 400 })
    expect(balanceOf(world, initial, 'ARS')).toBe(10)
  })

  it('rejects moving a deposit to another currency when that leaves a withdrawal uncovered', async () => {
    const initial = []
    const world = buildWorld({
      initial,
      transactions: [
        { id: 1, type: 'deposit', amount: 100, currencyCode: 'USD' },
        { id: 2, type: 'withdrawal', amount: 60, currencyCode: 'USD' }
      ]
    })

    await expect(updateWalletTransaction(req, 1, { currencyCode: 'ARS' })).rejects.toMatchObject({ statusCode: 400 })
    expect(balanceOf(world, initial, 'USD')).toBe(40)
  })

  it('rejects changing a withdrawal to a currency that cannot cover it', async () => {
    const initial = [{ currencyCode: 'ARS', amount: 50 }, { currencyCode: 'USD', amount: 100 }]
    const world = buildWorld({
      initial,
      transactions: [{ id: 1, type: 'withdrawal', amount: 80, currencyCode: 'USD' }]
    })

    await expect(updateWalletTransaction(req, 1, { currencyCode: 'ARS' })).rejects.toMatchObject({
      statusCode: 400,
      message: expect.stringMatching(/Saldo insuficiente en ARS/)
    })
    expect(balanceOf(world, initial, 'ARS')).toBe(50)
  })

  it('still lets a withdrawal grow while the balance covers it, and a deposit grow always', async () => {
    const initial = [{ currencyCode: 'ARS', amount: 100 }]
    const world = buildWorld({
      initial,
      transactions: [
        { id: 1, type: 'withdrawal', amount: 30, currencyCode: 'ARS' },
        { id: 2, type: 'deposit', amount: 10, currencyCode: 'ARS' }
      ]
    })

    await updateWalletTransaction(req, 1, { amount: 90 })
    await updateWalletTransaction(req, 2, { amount: 500 })

    expect(balanceOf(world, initial, 'ARS')).toBe(510)
  })

  it('rejects deleting a deposit that later withdrawals depend on', async () => {
    const initial = []
    const world = buildWorld({
      initial,
      transactions: [
        { id: 1, type: 'deposit', amount: 100, currencyCode: 'ARS' },
        { id: 2, type: 'withdrawal', amount: 90, currencyCode: 'ARS' }
      ]
    })

    await expect(deleteWalletTransaction(req, 1)).rejects.toMatchObject({ statusCode: 400 })
    expect(world.rows.map((row) => row.id)).toEqual([1, 2])
  })

  it('still lets a withdrawal be deleted', async () => {
    const initial = [{ currencyCode: 'ARS', amount: 100 }]
    const world = buildWorld({
      initial,
      transactions: [{ id: 1, type: 'withdrawal', amount: 90, currencyCode: 'ARS' }]
    })

    await deleteWalletTransaction(req, 1)

    expect(world.rows).toEqual([])
  })
})

describe('wallet edits lock the wallet', () => {
  it('updating, deleting a transaction and deleting a wallet read it with a lock', async () => {
    const initial = [{ currencyCode: 'ARS', amount: 100 }]
    const world = buildWorld({
      initial,
      transactions: [{ id: 1, type: 'deposit', amount: 10, currencyCode: 'ARS' }]
    })

    await updateWalletTransaction(req, 1, { amount: 20 })
    expect(world.locks[0]).toBe(true)

    world.locks.length = 0
    await deleteWalletTransaction(req, 1)
    expect(world.locks[0]).toBe(true)

    world.locks.length = 0
    world.rows = []
    WalletInitialBalance.findAll.mockResolvedValue([])
    await deleteWallet(req, 1)
    expect(world.locks[0]).toBe(true)
  })

  it('two withdrawals edited at once cannot both overdraw the wallet', async () => {
    const initial = [{ currencyCode: 'ARS', amount: 100 }]
    const world = buildWorld({
      initial,
      transactions: [
        { id: 1, type: 'withdrawal', amount: 30, currencyCode: 'ARS' },
        { id: 2, type: 'withdrawal', amount: 30, currencyCode: 'ARS' }
      ]
    })

    const results = await Promise.allSettled([
      updateWalletTransaction(req, 1, { amount: 70 }),
      updateWalletTransaction(req, 2, { amount: 70 })
    ])

    expect(results.map((result) => result.status).sort()).toEqual(['fulfilled', 'rejected'])
    expect(balanceOf(world, initial, 'ARS')).toBeGreaterThanOrEqual(0)
  })
})
