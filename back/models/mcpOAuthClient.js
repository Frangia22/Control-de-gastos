'use strict'

const { Model } = require('sequelize')
const { readStoredJson } = require('../helpers/parseStoredJson')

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
    status: DataTypes.BOOLEAN,
    redirectUris: {
      type: DataTypes.JSON,
      get () {
        return readStoredJson(this.getDataValue('redirectUris'))
      }
    }
  }, {
    sequelize,
    modelName: 'McpOAuthClient'
  })

  return McpOAuthClient
}
