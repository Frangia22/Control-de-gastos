'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class Currency extends Model {
    static associate (models) {
      this.hasMany(models.Movement, {
        foreignKey: 'currencyCode',
        sourceKey: 'code'
      })
    }
  }

  Currency.init({
    code: {
      type: DataTypes.STRING(3),
      allowNull: false,
      unique: true
    },
    name: DataTypes.STRING,
    symbol: DataTypes.STRING,
    status: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Currency',
    tableName: 'Currencies'
  })

  return Currency
}
