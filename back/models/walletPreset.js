'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class WalletPreset extends Model {
    static associate (models) {
      this.hasMany(models.UserWallet, {
        foreignKey: 'idWalletPreset'
      })
    }
  }

  WalletPreset.init({
    name: DataTypes.STRING,
    status: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'WalletPreset'
  })

  return WalletPreset
}
