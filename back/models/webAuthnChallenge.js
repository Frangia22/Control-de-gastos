'use strict'

const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class WebAuthnChallenge extends Model {
    static associate (models) {
      this.belongsTo(models.User, { foreignKey: 'idUser' })
    }
  }

  WebAuthnChallenge.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    challenge: DataTypes.STRING(255),
    purpose: DataTypes.ENUM('registration', 'authentication'),
    idUser: DataTypes.INTEGER,
    expiresAt: DataTypes.DATE,
    usedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'WebAuthnChallenge',
    tableName: 'WebAuthnChallenges'
  })

  return WebAuthnChallenge
}
