'use strict'
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('Movements', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      date: {
        type: Sequelize.DATE
      },
      idUser: {
        type: Sequelize.INTEGER,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      detail: {
        type: Sequelize.STRING
      },
      amount: {
        type: Sequelize.FLOAT
      },
      idMovementType: {
        type: Sequelize.INTEGER,
        references: {
          model: 'movementtypes',
          key: 'id'
        }
      },
      idWayToPay: {
        type: Sequelize.INTEGER,
        references: {
          model: 'waytopays',
          key: 'id'
        }
      },
      status: {
        type: Sequelize.BOOLEAN
      },
      reference: {
        type: Sequelize.STRING
      },
      notes: {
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
    await queryInterface.dropTable('Movements')
  }
}
