const { UserWallet } = require('../models')
const { ensureUniqueWalletName } = require('../helpers/walletNaming')

describe('walletNaming', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rechaza nombre duplicado en la misma cuenta', async () => {
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue({ id: 2, name: 'Lemon', idUser: 7 })

    await expect(ensureUniqueWalletName(7, 'Lemon')).rejects.toThrow(
      /Ya existe una wallet con ese nombre en tu cuenta/
    )
  })

  it('permite el mismo nombre al renombrar la wallet actual', async () => {
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue(null)

    await expect(ensureUniqueWalletName(7, 'Lemon', 2)).resolves.toBeUndefined()
  })

  it('rechaza renombrar a un nombre ya usado por otra wallet', async () => {
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue({ id: 99, name: 'Lemon', idUser: 7 })

    await expect(ensureUniqueWalletName(7, 'Lemon', 2)).rejects.toThrow(
      /Ya existe una wallet con ese nombre en tu cuenta/
    )
  })

  it('permite nombres iguales en distintos usuarios', async () => {
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue(null)

    await expect(ensureUniqueWalletName(12, 'Lemon')).resolves.toBeUndefined()
  })
})
