'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const wayToPayData = [
      { name: 'Efectivo', createAt: new Date(), updatedAt: new Date() },
      { name: 'Debito', createAt: new Date(), updatedAt: new Date() },
      { name: 'Transferencia', createAt: new Date(), updatedAt: new Date() },
      { name: 'Pago QR', createAt: new Date(), updatedAt: new Date() },
      { name: 'Cheque', createAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('WayToPay', wayToPayData)
    /**
     * Add seed commands here.
     *
     * Example:
     * await queryInterface.bulkInsert('People', [{
     *   name: 'John Doe',
     *   isBetaMember: false
     * }], {});
    */
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  }
}
