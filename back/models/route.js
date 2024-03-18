'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class route extends Model {
    static associate (models) {
      // define association here
    }
  }
  route.init({
    route: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Route'
  })
  return route
}
