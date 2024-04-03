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
          model: 'Users',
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
          model: 'MovementTypes',
          key: 'id'
        }
      },
      idWayToPay: {
        type: Sequelize.INTEGER,
        references: {
          model: 'WayToPays',
          key: 'id'
        }
      },
      status: {
        type: Sequelize.STRING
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
