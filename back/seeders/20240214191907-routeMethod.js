'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const routeMethods = [
      { idRoute: 1, idMethod: 1, nameRoute: 'getMovements', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 2, idMethod: 2, nameRoute: 'createMovements', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 3, idMethod: 3, nameRoute: 'updateMovements', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 4, idMethod: 4, nameRoute: 'deleteMovements', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 5, idMethod: 1, nameRoute: 'getUsers', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 6, idMethod: 2, nameRoute: 'createUsers', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 7, idMethod: 3, nameRoute: 'updateUsers', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 8, idMethod: 4, nameRoute: 'deleteUsers', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 9, idMethod: 1, nameRoute: 'getRols', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 10, idMethod: 2, nameRoute: 'createRols', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 11, idMethod: 3, nameRoute: 'updateRols', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 12, idMethod: 4, nameRoute: 'deleteRols', createdAt: new Date(), updatedAt: new Date() },
      { idRoute: 13, idMethod: 1, nameRoute: 'getPermissions', createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('RouteMethods', routeMethods)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('RouteMethods', null, {})
  }
}
