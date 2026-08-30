'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('WalletTransactions', 'sourceChannel', {
      type: Sequelize.ENUM('web', 'mcp'),
      allowNull: false,
      defaultValue: 'web'
    })
  },

  async down (queryInterface) {
    await queryInterface.removeColumn('WalletTransactions', 'sourceChannel')
  }
}
