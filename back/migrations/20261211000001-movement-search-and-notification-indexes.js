'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE Movements
      SET status = 'Pagado'
      WHERE status IN ('1', 'true', 'TRUE')
    `)
    await queryInterface.sequelize.query(`
      UPDATE Movements
      SET status = 'Pendiente'
      WHERE status IN ('0', 'false', 'FALSE')
    `)
    await queryInterface.addIndex('Movements', ['idUser', 'idMovementType', 'date'], {
      name: 'movements_user_type_date'
    })
    await queryInterface.sequelize.query(`
      DELETE newer
      FROM SentNotifications newer
      INNER JOIN SentNotifications older
        ON newer.idUser = older.idUser
        AND newer.identifier = older.identifier
        AND newer.id > older.id
    `)
    await queryInterface.addIndex('SentNotifications', ['idUser', 'identifier'], {
      name: 'sent_notifications_user_identifier',
      unique: true
    })
  },

  async down (queryInterface) {
    await queryInterface.removeIndex('SentNotifications', 'sent_notifications_user_identifier')
    await queryInterface.removeIndex('Movements', 'movements_user_type_date')
  }
}
