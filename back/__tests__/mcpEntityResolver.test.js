const { Category, WayToPay, UserWallet } = require('../models')
const {
  resolveCategory,
  resolveWayToPay,
  resolveWallet
} = require('../services/mcpEntityResolver')

describe('mcpEntityResolver', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('resuelve categoría única case-insensitive', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([
      { id: 4, name: 'Comida' },
      { id: 9, name: 'Transporte' }
    ])

    const result = await resolveCategory(' comida ', 'expense')
    expect(result).toEqual({ id: 4, name: 'Comida' })
  })

  it('rechaza categoría ambigua con opciones', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([
      { id: 4, name: 'Comida' },
      { id: 9, name: 'COMIDA' }
    ])

    const result = await resolveCategory('comida', 'expense')
    expect(result.error.error).toBe('CATEGORY_AMBIGUOUS')
    expect(result.error.options).toHaveLength(2)
  })

  it('rechaza wallet inexistente listando wallets', async () => {
    vi.spyOn(UserWallet, 'findAll').mockResolvedValue([
      { id: 1, name: 'Vacaciones' }
    ])

    const result = await resolveWallet(7, 'Emergencia')
    expect(result.error.error).toBe('WALLET_NOT_FOUND')
    expect(result.error.options).toEqual([{ id: 1, name: 'Vacaciones' }])
  })

  it('resuelve forma de pago única', async () => {
    vi.spyOn(WayToPay, 'findAll').mockResolvedValue([
      { id: 1, name: 'Efectivo' }
    ])

    const result = await resolveWayToPay('efectivo')
    expect(result).toEqual({ id: 1, name: 'Efectivo' })
  })
})
