'use strict'
const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate (models) {
      this.belongsTo(models.Rol, {
        foreignKey: 'idRol'
      })
      this.hasMany(models.Movement, {
        foreignKey: 'idUser'
      })
    }
  }

  User.init({
    firstname: DataTypes.STRING,
    lastname: DataTypes.STRING,
    username: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    status: DataTypes.BOOLEAN,
    idRol: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'User'
  })
  return User
}
