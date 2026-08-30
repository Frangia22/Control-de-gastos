'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class Movement extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate (models) {
      // define association here
      this.belongsTo(models.User, {
        foreignKey: 'idUser'
      })
      this.belongsTo(models.WayToPay, {
        foreignKey: 'idWayToPay'
      })
      this.belongsTo(models.MovementType, {
        foreignKey: 'idMovementType'
      })
      this.belongsTo(models.Category, {
        foreignKey: 'idCategory'
      })
      this.belongsTo(models.Currency, {
        foreignKey: 'currencyCode',
        targetKey: 'code'
      })
    }
  }
  Movement.init({
    date: DataTypes.DATE,
    idUser: DataTypes.INTEGER,
    detail: DataTypes.STRING,
    amount: DataTypes.FLOAT,
    currencyCode: DataTypes.STRING,
    idMovementType: DataTypes.INTEGER,
    idWayToPay: DataTypes.INTEGER,
    idCategory: DataTypes.INTEGER,
    status: DataTypes.BOOLEAN,
    reference: DataTypes.STRING,
    notes: DataTypes.STRING,
    sourceChannel: {
      type: DataTypes.ENUM('web', 'mcp'),
      allowNull: false,
      defaultValue: 'web'
    }
  }, {
    sequelize,
    modelName: 'Movement'
  })
  return Movement
}
