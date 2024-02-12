'use strict'
const { Model } = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class Movement extends Model {
    static associate (models) {
      this.belongsTo(models.User, {
        foreignKey: 'idUser'
      })
      this.belongsTo(models.TypeMovement, {
        foreignKey: 'idTypeMovement'
      })
      this.belongsTo(models.WayToPay, {
        foreignKey: 'idWayToPay'
      })
    }
  }
  Movement.init({
    date: DataTypes.DATE,
    idUser: DataTypes.INTEGER,
    detail: DataTypes.STRING,
    amount: DataTypes.FLOAT,
    idTypeMovement: DataTypes.INTEGER,
    idWayToPay: DataTypes.INTEGER,
    reference: DataTypes.STRING,
    notes: DataTypes.STRING,
    status: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Movement'
  })
  return Movement
}
