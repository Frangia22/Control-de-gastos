'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate (models) {
      // define association here
      this.belongsTo(models.Rol, {
        foreignKey: 'idRol'
      })
      this.hasMany(models.Movement, {
        foreignKey: 'idUser'
      })
      this.hasMany(models.UserWallet, {
        foreignKey: 'idUser'
      })
      this.hasMany(models.WalletTransaction, {
        foreignKey: 'idUser'
      })
      this.hasMany(models.WebAuthnCredential, {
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
    idRol: DataTypes.INTEGER,
    showSavingsTotalOnDashboard: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'User'
  })
  return User
}
