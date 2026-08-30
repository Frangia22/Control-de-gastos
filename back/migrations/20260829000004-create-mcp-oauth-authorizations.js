'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('McpOAuthAuthorizations', {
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
      clientId: {
        type: Sequelize.STRING(64),
        allowNull: false,
        references: {
          model: 'McpOAuthClients',
          key: 'clientId'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      clientLabel: {
        type: Sequelize.STRING(128),
        allowNull: false
      },
      scopes: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: '["mcp:tools"]'
      },
      status: {
        type: Sequelize.ENUM('active', 'revoked'),
        allowNull: false,
        defaultValue: 'active'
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

    await queryInterface.addIndex('McpOAuthAuthorizations', ['idUser'])
    await queryInterface.addIndex('McpOAuthAuthorizations', ['idUser', 'status'])
  },

  async down (queryInterface) {
    await queryInterface.dropTable('McpOAuthAuthorizations')
  }
}
