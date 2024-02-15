'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const wayToPays = [
      { name: 'Débito', status: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Efectivo', status: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Transferencia', status: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Cheque', status: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Tarjeta de crédito', status: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Pago QR', status: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Billetera virtual', status: true, createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('WayToPays', wayToPays)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('WayToPays', null, {})
  }
}
