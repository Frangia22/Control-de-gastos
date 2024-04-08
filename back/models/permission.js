'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class Permission extends Model {
    static associate (models) {
      this.belongsToMany(models.Rol, {
        through: 'PermissionRol',
        foreignKey: 'idPermission'
      })
      this.belongsTo(models.RouteMethod, {
        foreignKey: 'idRouteMethod'
      })
    }
  }
  Permission.init({
    idRouteMethod: DataTypes.INTEGER,
    name: DataTypes.STRING,
    status: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Permission'
  })
  return Permission
}
