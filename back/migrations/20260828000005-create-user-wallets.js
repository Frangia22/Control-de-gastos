'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('UserWallets', {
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
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      idWalletPreset: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'WalletPresets',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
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

    await queryInterface.addIndex('UserWallets', ['idUser', 'name'], {
      unique: true,
      name: 'user_wallets_id_user_name_unique'
    })

    await queryInterface.createTable('WalletInitialBalances', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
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
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0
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

    await queryInterface.addIndex('WalletInitialBalances', ['idUserWallet', 'currencyCode'], {
      unique: true,
      name: 'wallet_initial_balances_wallet_currency_unique'
    })
  },

  async down (queryInterface) {
    await queryInterface.dropTable('WalletInitialBalances')
    await queryInterface.dropTable('UserWallets')
  }
}
