'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class McpOAuthAuthorization extends Model {
    static associate (models) {
      this.belongsTo(models.User, { foreignKey: 'idUser' })
      this.belongsTo(models.McpOAuthClient, {
        foreignKey: 'clientId',
        targetKey: 'clientId'
      })
      this.hasMany(models.McpOAuthToken, { foreignKey: 'authorizationId' })
    }
  }

  McpOAuthAuthorization.init({
    idUser: DataTypes.INTEGER,
    clientId: DataTypes.STRING(64),
    clientLabel: DataTypes.STRING(128),
    scopes: DataTypes.JSON,
    status: DataTypes.ENUM('active', 'revoked'),
    revokedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'McpOAuthAuthorization'
  })

  return McpOAuthAuthorization
}
