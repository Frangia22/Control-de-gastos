'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class Permission extends Model {
    static associate (models) {
      this.hasMany(models.Rol, {
        foreignKey: 'idRol'
      })
      this.belongsTo(models.RouteMethod, {
        foreignKey: 'idRouteMethod'
      })
    }
  }
  Permission.init({
    idRol: DataTypes.INTEGER,
    idRouteMethod: DataTypes.INTEGER,
    name: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Permission'
  })
  return Permission
}
