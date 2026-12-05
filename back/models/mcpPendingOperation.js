'use strict'

const { Model } = require('sequelize')
const { readStoredJson } = require('../helpers/parseStoredJson')

module.exports = (sequelize, DataTypes) => {
  class McpPendingOperation extends Model {
    static associate (models) {
      this.belongsTo(models.User, { foreignKey: 'idUser' })
    }
  }

  McpPendingOperation.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    idUser: DataTypes.INTEGER,
    operationType: DataTypes.ENUM(
      'income',
      'expense',
      'savings_deposit',
      'savings_withdrawal',
      'movement_update',
      'movement_delete',
      'budget_upsert',
      'wallet_create'
    ),
    status: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'expired'),
    payload: {
      type: DataTypes.JSON,
      get () {
        return readStoredJson(this.getDataValue('payload'))
      }
    },
    summaryEs: DataTypes.TEXT,
    expiresAt: DataTypes.DATE,
    confirmedAt: DataTypes.DATE,
    resultRef: {
      type: DataTypes.JSON,
      get () {
        return readStoredJson(this.getDataValue('resultRef'))
      }
    }
  }, {
    sequelize,
    modelName: 'McpPendingOperation'
  })

  return McpPendingOperation
}
