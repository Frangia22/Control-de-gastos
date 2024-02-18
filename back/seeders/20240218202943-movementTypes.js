'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const movementTypes = [
      { name: 'Ingreso', status: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Egreso', status: true, createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('MovementTypes', movementTypes)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('MovementsTypes', null, {})
  }
}
