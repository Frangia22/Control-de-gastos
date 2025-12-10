'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class PushSubscription extends Model {
    static associate (models) {
      this.belongsTo(models.User, {
        foreignKey: 'idUser'
      })
    }
  }
  PushSubscription.init({
    idUser: {
      type: DataTypes.INTEGER,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    endpoint: DataTypes.TEXT,
    p256dh: DataTypes.TEXT,
    auth: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'PushSubscription'
  })
  return PushSubscription
}
