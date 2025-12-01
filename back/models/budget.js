'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class Budget extends Model {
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
      this.belongsTo(models.Category, {
        foreignKey: 'idCategory'
      })
    }
  }
  Budget.init({
    idUser: DataTypes.INTEGER,
    idCategory: DataTypes.INTEGER,
    amount: DataTypes.FLOAT
  }, {
    sequelize,
    modelName: 'Budget'
  })
  return Budget
}
