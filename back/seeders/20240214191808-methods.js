'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const methods = [
      { method: 'GET', createdAt: new Date(), updatedAt: new Date() },
      { method: 'POST', createdAt: new Date(), updatedAt: new Date() },
      { method: 'PUT', createdAt: new Date(), updatedAt: new Date() },
      { method: 'DELETE', createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('Methods', methods)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Methods', null, {})
  }
}
