'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const permission = [
      { idRouteMethod: 1, name: 'viewMovements', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 2, name: 'createMovement', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 3, name: 'updateMovement', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 4, name: 'deleteMovement', status: true, createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('Permissions', permission)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Permissions', null, {})
  }
}
