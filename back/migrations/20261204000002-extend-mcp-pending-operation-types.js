'use strict'

const ORIGINAL_OPERATION_TYPES = ['income', 'expense', 'savings_deposit', 'savings_withdrawal']
const EXTENDED_OPERATION_TYPES = [
  ...ORIGINAL_OPERATION_TYPES,
  'movement_update',
  'movement_delete',
  'budget_upsert',
  'wallet_create'
]

async function setOperationTypeEnum (queryInterface, Sequelize, values) {
  await queryInterface.changeColumn('McpPendingOperations', 'operationType', {
    type: Sequelize.ENUM(...values),
    allowNull: false
  })
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await setOperationTypeEnum(queryInterface, Sequelize, EXTENDED_OPERATION_TYPES)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('McpPendingOperations', {
      operationType: EXTENDED_OPERATION_TYPES.filter((type) => !ORIGINAL_OPERATION_TYPES.includes(type))
    })
    await setOperationTypeEnum(queryInterface, Sequelize, ORIGINAL_OPERATION_TYPES)
  }
}
