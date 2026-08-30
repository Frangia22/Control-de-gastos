'use strict'

const { Model } = require('sequelize')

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
    operationType: DataTypes.ENUM('income', 'expense', 'savings_deposit', 'savings_withdrawal'),
    status: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'expired'),
    payload: DataTypes.JSON,
    summaryEs: DataTypes.TEXT,
    expiresAt: DataTypes.DATE,
    confirmedAt: DataTypes.DATE,
    resultRef: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'McpPendingOperation'
  })

  return McpPendingOperation
}
