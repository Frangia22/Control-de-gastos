'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const permission = [
      { idRol: 2, idRouteMethod: 1, name: 'viewMovements', createdAt: new Date(), updatedAt: new Date() },
      { idRol: 2, idRouteMethod: 2, name: 'createMovement', createdAt: new Date(), updatedAt: new Date() },
      { idRol: 2, idRouteMethod: 3, name: 'updateMovement', createdAt: new Date(), updatedAt: new Date() },
      { idRol: 2, idRouteMethod: 4, name: 'deleteMovement', createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('Permissions', permission)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Permissions', null, {})
  }
}
