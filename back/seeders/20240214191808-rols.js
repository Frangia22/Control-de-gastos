'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const rols = [
      { rolName: 'Admin', status: true, createdAt: new Date(), updatedAt: new Date() },
      { rolName: 'Cliente', status: true, createdAt: new Date(), updatedAt: new Date() }
    ]
    await queryInterface.bulkInsert('Rols', rols)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Rols', null, {})
  }
}
