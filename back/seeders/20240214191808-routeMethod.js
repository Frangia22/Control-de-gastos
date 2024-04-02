'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const routeMethods = [
      { idRoute: 1, idMethod: 1, nameRoute: 'getMovements', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 2, idMethod: 2, nameRoute: 'createMovements', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 3, idMethod: 3, nameRoute: 'updateMovements', status: true, createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 4, idMethod: 4, nameRoute: 'deleteMovements', status: true, createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('RouteMethods', routeMethods)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('RouteMethods', null, {})
  }
}
