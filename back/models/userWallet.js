'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class UserWallet extends Model {
    static associate (models) {
      this.belongsTo(models.User, {
        foreignKey: 'idUser'
      })
      this.belongsTo(models.WalletPreset, {
        foreignKey: 'idWalletPreset'
      })
      this.hasMany(models.WalletInitialBalance, {
        foreignKey: 'idUserWallet'
      })
      this.hasMany(models.WalletTransaction, {
        foreignKey: 'idUserWallet'
      })
    }
  }

  UserWallet.init({
    idUser: DataTypes.INTEGER,
    name: DataTypes.STRING,
    idWalletPreset: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'UserWallet'
  })

  return UserWallet
}
