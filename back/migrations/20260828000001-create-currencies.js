'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('Currencies', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      code: {
        type: Sequelize.STRING(3),
        allowNull: false,
        unique: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      symbol: {
        type: Sequelize.STRING(10),
        allowNull: false
      },
      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    })

    const now = new Date()
    await queryInterface.bulkInsert('Currencies', [
      { code: 'ARS', name: 'Peso argentino', symbol: '$', status: true, createdAt: now, updatedAt: now },
      { code: 'USD', name: 'Dólar estadounidense', symbol: 'US$', status: true, createdAt: now, updatedAt: now },
      { code: 'EUR', name: 'Euro', symbol: '€', status: true, createdAt: now, updatedAt: now }
    ])
  },

  async down (queryInterface) {
    await queryInterface.bulkDelete('Currencies', null, {})
    await queryInterface.dropTable('Currencies')
  }
}
