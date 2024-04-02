'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const routes = [
      { route: '/v1/movements', status: true, createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/movements', status: true, createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/movements/:id', status: true, createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/movements/:id', status: true, createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('Routes', routes)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Routes', null, {})
  }
}
