'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class McpPersonalAccessToken extends Model {
    static associate (models) {
      this.belongsTo(models.User, { foreignKey: 'idUser' })
    }
  }

  McpPersonalAccessToken.init({
    idUser: DataTypes.INTEGER,
    label: DataTypes.STRING(128),
    tokenHash: DataTypes.STRING(64),
    tokenPrefix: DataTypes.STRING(32),
    revokedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'McpPersonalAccessToken'
  })

  return McpPersonalAccessToken
}
