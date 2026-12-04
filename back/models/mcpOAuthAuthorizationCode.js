'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class McpOAuthAuthorizationCode extends Model {
    static associate (models) {
      this.belongsTo(models.McpOAuthAuthorization, { foreignKey: 'authorizationId' })
    }
  }

  McpOAuthAuthorizationCode.init({
    codeHash: DataTypes.STRING(64),
    authorizationId: DataTypes.INTEGER,
    clientId: DataTypes.STRING(64),
    redirectUri: DataTypes.TEXT,
    codeChallenge: DataTypes.STRING(128),
    expiresAt: DataTypes.DATE,
    usedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'McpOAuthAuthorizationCode'
  })

  return McpOAuthAuthorizationCode
}
