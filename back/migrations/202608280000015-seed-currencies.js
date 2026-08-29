'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    const [existing] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM Currencies'
    )
    if (Number(existing[0].count) > 0) {
      return
    }

    const now = new Date()
    await queryInterface.bulkInsert('Currencies', [
      { code: 'ARS', name: 'Peso argentino', symbol: '$', status: true, createdAt: now, updatedAt: now },
      { code: 'USD', name: 'Dólar estadounidense', symbol: 'US$', status: true, createdAt: now, updatedAt: now },
      { code: 'EUR', name: 'Euro', symbol: '€', status: true, createdAt: now, updatedAt: now }
    ])
  },

  async down (queryInterface) {
    await queryInterface.bulkDelete('Currencies', {
      code: ['ARS', 'USD', 'EUR']
    })
  }
}
