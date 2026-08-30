'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class McpOAuthClient extends Model {
    static associate (models) {
      this.hasMany(models.McpOAuthAuthorization, {
        foreignKey: 'clientId',
        sourceKey: 'clientId'
      })
    }
  }

  McpOAuthClient.init({
    clientId: {
      type: DataTypes.STRING(64),
      primaryKey: true
    },
    label: DataTypes.STRING(128),
    status: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'McpOAuthClient'
  })

  return McpOAuthClient
}
