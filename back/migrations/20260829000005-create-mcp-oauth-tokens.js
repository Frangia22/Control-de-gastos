'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('McpOAuthTokens', {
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
      authorizationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'McpOAuthAuthorizations',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      accessTokenHash: {
        type: Sequelize.STRING(64),
        allowNull: false
      },
      refreshTokenHash: {
        type: Sequelize.STRING(64),
        allowNull: true
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      revokedAt: {
        type: Sequelize.DATE,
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

    await queryInterface.addIndex('McpOAuthTokens', ['accessTokenHash'], { unique: true })
    await queryInterface.addIndex('McpOAuthTokens', ['authorizationId'])
    await queryInterface.addIndex('McpOAuthTokens', ['idUser'])
  },

  async down (queryInterface) {
    await queryInterface.dropTable('McpOAuthTokens')
  }
}
