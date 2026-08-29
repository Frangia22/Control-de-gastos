const { walletPresetsService } = require('../services')

const getAllWalletPresets = async (req, res) => {
  try {
    const presets = await walletPresetsService.getAllWalletPresets()
    res.status(200).json(presets)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las wallets sugeridas' })
  }
}

module.exports = {
  getAllWalletPresets
}
