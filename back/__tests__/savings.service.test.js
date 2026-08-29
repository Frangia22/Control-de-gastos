const { resetExchangeRateCache } = require('../services/exchangeRate')
const {
  UserWallet,
  WalletInitialBalance,
  WalletTransaction,
  sequelize
} = require('../models')
const {
  deleteWallet,
  getWalletById,
  getSavingsTotal
} = require('../services/savings')

const mockReq = { user: { idUser: 7 } }

const stubRatesFetch = () => {
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const isUsd = String(url).includes('dolares')
    return {
      ok: true,
      json: async () => ({ venta: isUsd ? 1000 : 1100 })
    }
  }))
}

describe('savings service (RF-9, RF-13)', () => {
  beforeEach(() => {
    resetExchangeRateCache()
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('rechaza eliminar wallet con saldo distinto de cero', async () => {
    vi.spyOn(sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue({
      id: 1,
      idUser: 7,
      name: 'Ripio',
      destroy: vi.fn()
    })
    vi.spyOn(WalletInitialBalance, 'findAll').mockResolvedValue([
      { currencyCode: 'ARS', amount: 150 }
    ])
    vi.spyOn(WalletTransaction, 'findAll').mockResolvedValue([])

    await expect(deleteWallet(mockReq, 1)).rejects.toMatchObject({
      message: expect.stringMatching(/No se puede eliminar una wallet con saldo/),
      statusCode: 400
    })
  })

  it('expone total convertido ARS cuando hay cotización (RF-9)', async () => {
    stubRatesFetch()
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue({
      id: 1,
      idUser: 7,
      name: 'Ripio',
      idWalletPreset: null,
      createdAt: new Date()
    })
    vi.spyOn(WalletInitialBalance, 'findAll').mockResolvedValue([
      { currencyCode: 'USD', amount: 10 }
    ])
    vi.spyOn(WalletTransaction, 'findAll').mockResolvedValue([])

    const wallet = await getWalletById(mockReq, 1)

    expect(wallet.conversionAvailable).toBe(true)
    expect(wallet.totalConvertedArs).toBe(10000)
  })

  it('devuelve total ahorrado 0 sin wallets si la conversión está disponible', async () => {
    stubRatesFetch()
    vi.spyOn(UserWallet, 'findAll').mockResolvedValue([])

    const total = await getSavingsTotal(mockReq)

    expect(total).toMatchObject({
      conversionStatus: 'ok',
      savingsTotalArs: 0,
      walletsCount: 0
    })
  })

  it('suma totales convertidos de todas las wallets del usuario', async () => {
    stubRatesFetch()
    vi.spyOn(UserWallet, 'findAll').mockResolvedValue([
      { id: 1, idUser: 7, name: 'A', idWalletPreset: null, createdAt: new Date() },
      { id: 2, idUser: 7, name: 'B', idWalletPreset: null, createdAt: new Date() }
    ])
    vi.spyOn(UserWallet, 'findOne').mockImplementation(async ({ where }) => ({
      id: where.id,
      idUser: 7,
      name: `Wallet ${where.id}`,
      idWalletPreset: null,
      createdAt: new Date()
    }))
    vi.spyOn(WalletInitialBalance, 'findAll').mockImplementation(async ({ where }) => {
      if (where.idUserWallet === 1) return [{ currencyCode: 'USD', amount: 10 }]
      if (where.idUserWallet === 2) return [{ currencyCode: 'EUR', amount: 5 }]
      return []
    })
    vi.spyOn(WalletTransaction, 'findAll').mockResolvedValue([])

    const total = await getSavingsTotal(mockReq)

    expect(total.conversionStatus).toBe('ok')
    expect(total.savingsTotalArs).toBe(15500)
    expect(total.walletsCount).toBe(2)
  })

  it('informa conversión no disponible sin total ahorrado', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network error')))
    vi.spyOn(UserWallet, 'findAll').mockResolvedValue([
      { id: 1, idUser: 7, name: 'A', idWalletPreset: null, createdAt: new Date() }
    ])
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue({
      id: 1,
      idUser: 7,
      name: 'A',
      idWalletPreset: null,
      createdAt: new Date()
    })
    vi.spyOn(WalletInitialBalance, 'findAll').mockResolvedValue([
      { currencyCode: 'USD', amount: 10 }
    ])
    vi.spyOn(WalletTransaction, 'findAll').mockResolvedValue([])

    const total = await getSavingsTotal(mockReq)

    expect(total).toMatchObject({
      conversionStatus: 'unavailable',
      savingsTotalArs: null,
      conversionMessage: expect.stringMatching(/No se pudieron calcular/)
    })
  })
})
