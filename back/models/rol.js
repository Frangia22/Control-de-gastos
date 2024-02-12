'use strict'
const { Model } = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class Rol extends Model {
    static associate (models) {
      this.hasMany(models.User, {
        foreignKey: 'idRol'
      })
    }
  }
  Rol.init({
    rolName: DataTypes.STRING,
    status: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Rol'
  })
  return Rol
}
