'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const methods = [
      { method: 'GET', status: true, createdAt: new Date(), updatedAt: new Date() },
      { method: 'POST', status: true, createdAt: new Date(), updatedAt: new Date() },
      { method: 'PUT', status: true, createdAt: new Date(), updatedAt: new Date() },
      { method: 'DELETE', status: true, createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('Methods', methods)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Methods', null, {})
  }
}
