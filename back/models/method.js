'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class method extends Model {
    static associate (models) {
      // define association here
    }
  }
  method.init({
    method: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Method'
  })
  return method
}
