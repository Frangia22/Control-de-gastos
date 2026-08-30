'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class McpOAuthToken extends Model {
    static associate (models) {
      this.belongsTo(models.User, { foreignKey: 'idUser' })
      this.belongsTo(models.McpOAuthAuthorization, { foreignKey: 'authorizationId' })
    }
  }

  McpOAuthToken.init({
    idUser: DataTypes.INTEGER,
    authorizationId: DataTypes.INTEGER,
    accessTokenHash: DataTypes.STRING(64),
    refreshTokenHash: DataTypes.STRING(64),
    expiresAt: DataTypes.DATE,
    revokedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'McpOAuthToken'
  })

  return McpOAuthToken
}
