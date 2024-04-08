'use strict'
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('PermissionRol', {
      idPermission: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Permissions',
          key: 'id'
        }
      },
      idRol: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Rols',
          key: 'id'
        },
        allowNull: false
      }
    })
  },
  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('PermissionRol')
  }
}
