'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class PermissionRol extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
  }
  PermissionRol.init({
    idRol: {
      type: DataTypes.INTEGER
    },
    idPermission: {
      type: DataTypes.INTEGER
    }
  }, {
    sequelize,
    modelName: 'PermissionRol',
    timestamps: false,
    freezeTableName: true
  })
  return PermissionRol
}
