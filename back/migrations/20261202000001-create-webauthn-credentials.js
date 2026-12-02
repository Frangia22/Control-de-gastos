'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('WebAuthnCredentials', {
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
      credentialId: {
        type: Sequelize.STRING(512),
        allowNull: false,
        unique: true
      },
      publicKey: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      counter: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: 0
      },
      transports: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      deviceLabel: {
        type: Sequelize.STRING(64),
        allowNull: false
      },
      lastUsedAt: {
        type: Sequelize.DATE,
        allowNull: true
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

    await queryInterface.addIndex('WebAuthnCredentials', ['idUser'])
    await queryInterface.addIndex('WebAuthnCredentials', ['idUser', 'revokedAt'])
  },

  async down (queryInterface) {
    await queryInterface.dropTable('WebAuthnCredentials')
  }
}
