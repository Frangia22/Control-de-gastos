'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class WebAuthnCredential extends Model {
    static associate (models) {
      this.belongsTo(models.User, { foreignKey: 'idUser' })
    }
  }

  WebAuthnCredential.init({
    idUser: DataTypes.INTEGER,
    credentialId: DataTypes.STRING(512),
    publicKey: DataTypes.TEXT,
    counter: DataTypes.BIGINT,
    transports: DataTypes.STRING(255),
    deviceLabel: DataTypes.STRING(64),
    lastUsedAt: DataTypes.DATE,
    revokedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'WebAuthnCredential',
    tableName: 'WebAuthnCredentials'
  })

  return WebAuthnCredential
}
