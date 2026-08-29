'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Movements', 'currencyCode', {
      type: Sequelize.STRING(3),
      allowNull: false,
      defaultValue: 'ARS',
      references: {
        model: 'Currencies',
        key: 'code'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    })
  },

  async down (queryInterface) {
    await queryInterface.removeColumn('Movements', 'currencyCode')
  }
}
