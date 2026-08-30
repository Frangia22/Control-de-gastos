'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('McpPendingOperations', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4
      },
      idUser: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      operationType: {
        type: Sequelize.ENUM('income', 'expense', 'savings_deposit', 'savings_withdrawal'),
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('pending', 'confirmed', 'cancelled', 'expired'),
        allowNull: false,
        defaultValue: 'pending'
      },
      payload: {
        type: Sequelize.JSON,
        allowNull: false
      },
      summaryEs: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      confirmedAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      resultRef: {
        type: Sequelize.JSON,
        allowNull: true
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

    await queryInterface.addIndex('McpPendingOperations', ['idUser', 'status'])
    await queryInterface.addIndex('McpPendingOperations', ['expiresAt'])
  },

  async down (queryInterface) {
    await queryInterface.dropTable('McpPendingOperations')
  }
}
