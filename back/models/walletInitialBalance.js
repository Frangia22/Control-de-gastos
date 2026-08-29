'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class WalletInitialBalance extends Model {
    static associate (models) {
      this.belongsTo(models.UserWallet, {
        foreignKey: 'idUserWallet'
      })
      this.belongsTo(models.Currency, {
        foreignKey: 'currencyCode',
        targetKey: 'code'
      })
    }
  }

  WalletInitialBalance.init({
    idUserWallet: DataTypes.INTEGER,
    currencyCode: DataTypes.STRING,
    amount: DataTypes.FLOAT
  }, {
    sequelize,
    modelName: 'WalletInitialBalance'
  })

  return WalletInitialBalance
}
