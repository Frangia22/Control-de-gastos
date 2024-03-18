'use strict'
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('routeMethods', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      idRoute: {
        type: Sequelize.INTEGER,
        references: {
          model: 'routes',
          key: 'id'
        }
      },
      idMethod: {
        type: Sequelize.INTEGER,
        references: {
          model: 'methods',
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
    await queryInterface.dropTable('routeMethods')
  }
}
