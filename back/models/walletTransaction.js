'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class WalletTransaction extends Model {
    static associate (models) {
      this.belongsTo(models.User, {
        foreignKey: 'idUser'
      })
      this.belongsTo(models.UserWallet, {
        foreignKey: 'idUserWallet'
      })
      this.belongsTo(models.Currency, {
        foreignKey: 'currencyCode',
        targetKey: 'code'
      })
      this.belongsTo(models.Movement, {
        foreignKey: 'linkedMovementId'
      })
    }
  }

  WalletTransaction.init({
    idUser: DataTypes.INTEGER,
    idUserWallet: DataTypes.INTEGER,
    type: DataTypes.ENUM('deposit', 'withdrawal'),
    amount: DataTypes.FLOAT,
    currencyCode: DataTypes.STRING,
    date: DataTypes.DATE,
    linkedMovementId: DataTypes.INTEGER,
    transferGroupId: DataTypes.STRING,
    notes: DataTypes.STRING,
    sourceChannel: {
      type: DataTypes.ENUM('web', 'mcp'),
      allowNull: false,
      defaultValue: 'web'
    }
  }, {
    sequelize,
    modelName: 'WalletTransaction'
  })

  return WalletTransaction
}
