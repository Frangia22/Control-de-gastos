const { Sequelize } = require('sequelize')
const mysql = require('mysql2/promise')
const { McpPendingOperation } = require('../models')
const { persistPendingOperation } = require('../services/mcpWriteExecutor')
const migration = require('../migrations/20261204000002-extend-mcp-pending-operation-types')

const ORIGINAL_TYPES = ['income', 'expense', 'savings_deposit', 'savings_withdrawal']
const NEW_TYPES = ['movement_update', 'movement_delete', 'budget_upsert', 'wallet_create']
const SCRATCH_DATABASE = `budget_mcp_enum_scratch_${process.pid}`

function operationTypeValues () {
  const attribute = McpPendingOperation.getAttributes().operationType
  return attribute.values || attribute.type.values
}

describe('McpPendingOperation operation types', () => {
  it('lists the eight operation types', () => {
    expect(operationTypeValues()).toEqual([...ORIGINAL_TYPES, ...NEW_TYPES])
  })

  it('rejects an unknown operation type with INVALID_OPERATION', async () => {
    await expect(persistPendingOperation({ mcpUser: { idUser: 7 } }, {}, 'not_a_type'))
      .rejects.toMatchObject({ code: 'INVALID_OPERATION', message: 'Tipo de operación no soportado.' })
  })

  it('rejects operation types that are not implemented yet', async () => {
    await expect(persistPendingOperation({ mcpUser: { idUser: 7 } }, {}, 'wallet_create'))
      .rejects.toMatchObject({ code: 'INVALID_OPERATION' })
  })
})

describe('extend operationType enum migration', () => {
  let admin
  let sequelize

  beforeAll(async () => {
    admin = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || ''
    })
    await admin.query(`CREATE DATABASE \`${SCRATCH_DATABASE}\``)
    sequelize = new Sequelize(SCRATCH_DATABASE, process.env.DB_USERNAME || 'root', process.env.DB_PASSWORD || '', {
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      dialect: 'mysql',
      logging: false
    })
    await sequelize.query(`
      CREATE TABLE McpPendingOperations (
        id CHAR(36) NOT NULL PRIMARY KEY,
        idUser INT NOT NULL,
        operationType ENUM('income', 'expense', 'savings_deposit', 'savings_withdrawal') NOT NULL,
        status ENUM('pending', 'confirmed', 'cancelled', 'expired') NOT NULL DEFAULT 'pending',
        payload JSON NOT NULL,
        summaryEs TEXT NOT NULL,
        expiresAt DATETIME NOT NULL,
        confirmedAt DATETIME NULL,
        resultRef JSON NULL,
        createdAt DATETIME NOT NULL,
        updatedAt DATETIME NOT NULL
      )
    `)
  })

  afterAll(async () => {
    if (sequelize) await sequelize.close()
    if (admin) {
      await admin.query(`DROP DATABASE IF EXISTS \`${SCRATCH_DATABASE}\``)
      await admin.end()
    }
  })

  function row (id, operationType) {
    const now = new Date('2026-12-04T18:00:00.000Z')
    return {
      id,
      idUser: 7,
      operationType,
      status: 'pending',
      payload: JSON.stringify({ amount: 10 }),
      summaryEs: 'Fila original',
      expiresAt: now,
      createdAt: now,
      updatedAt: now
    }
  }

  it('widens the enum and down keeps the original rows', async () => {
    const queryInterface = sequelize.getQueryInterface()
    await queryInterface.bulkInsert('McpPendingOperations', [
      row('11111111-1111-1111-1111-111111111111', 'income'),
      row('22222222-2222-2222-2222-222222222222', 'expense')
    ])

    await migration.up(queryInterface, Sequelize)

    const [afterUp] = await sequelize.query(
      'SELECT id, operationType FROM McpPendingOperations ORDER BY id'
    )
    expect(afterUp).toEqual([
      { id: '11111111-1111-1111-1111-111111111111', operationType: 'income' },
      { id: '22222222-2222-2222-2222-222222222222', operationType: 'expense' }
    ])

    await queryInterface.bulkInsert('McpPendingOperations', [
      row('33333333-3333-3333-3333-333333333333', 'movement_update')
    ])

    await migration.down(queryInterface, Sequelize)

    const [afterDown] = await sequelize.query(
      'SELECT id, operationType FROM McpPendingOperations ORDER BY id'
    )
    expect(afterDown).toEqual([
      { id: '11111111-1111-1111-1111-111111111111', operationType: 'income' },
      { id: '22222222-2222-2222-2222-222222222222', operationType: 'expense' }
    ])

    const [columns] = await sequelize.query(
      `SELECT COLUMN_TYPE FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'McpPendingOperations' AND COLUMN_NAME = 'operationType'`,
      { replacements: [SCRATCH_DATABASE] }
    )
    expect(columns[0].COLUMN_TYPE).toBe(
      "enum('income','expense','savings_deposit','savings_withdrawal')"
    )
  })
})
