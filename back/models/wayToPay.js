'use strict'
const { Model } = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class WayToPay extends Model {
    static associate (models) {
      this.hasMany(models.Movement, {
        foreignKey: 'idWayToPay'
      })
    }
  }
  WayToPay.init({
    name: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'WayToPay'
  })
  return WayToPay
}
