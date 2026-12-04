'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('McpOAuthClients', 'redirectUris', {
      type: Sequelize.JSON,
      allowNull: true
    })

    await queryInterface.createTable('McpOAuthAuthorizationCodes', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },
      codeHash: {
        type: Sequelize.STRING(64),
        allowNull: false,
        unique: true
      },
      authorizationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'McpOAuthAuthorizations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      clientId: {
        type: Sequelize.STRING(64),
        allowNull: false
      },
      redirectUri: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      codeChallenge: {
        type: Sequelize.STRING(128),
        allowNull: false
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      usedAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    })
  },

  async down (queryInterface) {
    await queryInterface.dropTable('McpOAuthAuthorizationCodes')
    await queryInterface.removeColumn('McpOAuthClients', 'redirectUris')
  }
}
