const { WalletPreset } = require('../models')

const getAllWalletPresets = async () => {
  return WalletPreset.findAll({
    where: { status: true },
    attributes: ['id', 'name', 'status'],
    order: [['name', 'ASC']]
  })
}

module.exports = {
  getAllWalletPresets
}
