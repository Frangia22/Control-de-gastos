'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const permission = [
      { idRouteMethod: 1, name: 'viewMovements', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 2, name: 'createMovement', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 3, name: 'updateMovement', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 4, name: 'deleteMovement', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 5, name: 'viewUsers', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 6, name: 'createUser', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 7, name: 'updateUser', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 8, name: 'deleteUser', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 9, name: 'viewRols', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 10, name: 'createRol', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 11, name: 'updateRol', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 12, name: 'deleteRol', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRouteMethod: 13, name: 'viewPermissions', status: true, createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('Permissions', permission)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Permissions', null, {})
  }
}
