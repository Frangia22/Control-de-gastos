'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const routes = [
      { route: '/v1/movements', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/movements', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/movements/:id', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/movements/:id', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/users', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/users', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/users/:id', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/users/:id', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/rols', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/rols', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/rols/:id', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/rols/:id', createdAt: new Date(), updatedAt: new Date() },
      { route: '/v1/rols/permissions', createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('Routes', routes)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Routes', null, {})
  }
}
