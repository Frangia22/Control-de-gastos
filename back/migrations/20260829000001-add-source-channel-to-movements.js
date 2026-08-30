'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Movements', 'sourceChannel', {
      type: Sequelize.ENUM('web', 'mcp'),
      allowNull: false,
      defaultValue: 'web'
    })
  },

  async down (queryInterface) {
    await queryInterface.removeColumn('Movements', 'sourceChannel')
  }
}
