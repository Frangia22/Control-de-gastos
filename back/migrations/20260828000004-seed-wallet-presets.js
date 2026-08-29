'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    const [existing] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM WalletPresets'
    )
    if (Number(existing[0].count) > 0) {
      return
    }

    const now = new Date()
    const presets = [
      'Takenos',
      'Ripio',
      'Lemon',
      'Binance',
      'Mercado Pago',
      'Efectivo',
      'Brubank',
      'Ualá'
    ]

    await queryInterface.bulkInsert('WalletPresets', presets.map((name) => ({
      name,
      status: true,
      createdAt: now,
      updatedAt: now
    })))
  },

  async down (queryInterface) {
    await queryInterface.bulkDelete('WalletPresets', {
      name: ['Takenos', 'Ripio', 'Lemon', 'Binance', 'Mercado Pago', 'Efectivo', 'Brubank', 'Ualá']
    })
  }
}
