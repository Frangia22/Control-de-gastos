'use strict'
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('RouteMethods', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      idRoute: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Routes',
          key: 'id'
        }
      },
      idMethod: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Methods',
          key: 'id'
        }
      },
      nameRoute: {
        type: Sequelize.STRING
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
  },
  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('RouteMethods')
  }
}
