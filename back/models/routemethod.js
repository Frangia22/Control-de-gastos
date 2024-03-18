'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class routeMethod extends Model {
    static associate (models) {
      this.belongsTo(models.Route, {
        foreignKey: 'idRoute'
      })
      this.belongsTo(models.Method, {
        foreignKey: 'idMethod'
      })
    }
  }
  routeMethod.init({
    idRoute: DataTypes.INTEGER,
    idMethod: DataTypes.INTEGER,
    nameRoute: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'RouteMethod'
  })
  return routeMethod
}
