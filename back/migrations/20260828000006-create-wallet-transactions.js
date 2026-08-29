'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('WalletTransactions', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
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
      idUserWallet: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'UserWallets',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      type: {
        type: Sequelize.ENUM('deposit', 'withdrawal'),
        allowNull: false
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      currencyCode: {
        type: Sequelize.STRING(3),
        allowNull: false,
        references: {
          model: 'Currencies',
          key: 'code'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      linkedMovementId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'Movements',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      transferGroupId: {
        type: Sequelize.STRING(36),
        allowNull: true
      },
      notes: {
        type: Sequelize.STRING,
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

    await queryInterface.addIndex('WalletTransactions', ['idUser'])
    await queryInterface.addIndex('WalletTransactions', ['idUserWallet'])
    await queryInterface.addIndex('WalletTransactions', ['transferGroupId'])
  },

  async down (queryInterface) {
    await queryInterface.dropTable('WalletTransactions')
  }
}
