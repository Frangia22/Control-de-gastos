'use strict'

// Two accounts with the same email or username make sign-in ambiguous and let a
// second account shadow the first, and the code-level check cannot stop two
// requests that arrive together. Only the database can.
//
// The columns use a case- and accent-insensitive collation, so "Ana@x.com" and
// "ana@x.com" count as the same value, which matches how sign-in looks them up.
//
// A repeated value is never fixed here: deleting or renaming someone's account is
// not a decision a migration should make. It stops and lists the account ids.

const COLUMNS = [
  { column: 'email', index: 'users_email_unique' },
  { column: 'username', index: 'users_username_unique' }
]

const findRepeated = async (queryInterface, column) => {
  const [rows] = await queryInterface.sequelize.query(`
    SELECT GROUP_CONCAT(id ORDER BY id) AS ids
    FROM Users
    WHERE ${column} IS NOT NULL
    GROUP BY ${column}
    HAVING COUNT(*) > 1
  `)
  return rows.map((row) => row.ids)
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    const problems = []
    for (const { column } of COLUMNS) {
      const groups = await findRepeated(queryInterface, column)
      if (groups.length > 0) {
        problems.push(`${column}: accounts sharing the same value (ids) ${groups.join(' | ')}`)
      }
    }
    if (problems.length > 0) {
      throw new Error(
        'Cannot add the unique indexes on Users: ' + problems.join('; ') +
        '. Fix those accounts first (rename or remove the extra ones), then run the migration again.'
      )
    }

    for (const { column, index } of COLUMNS) {
      await queryInterface.addIndex('Users', [column], { name: index, unique: true })
    }
  },

  async down (queryInterface) {
    for (const { index } of COLUMNS) {
      await queryInterface.removeIndex('Users', index)
    }
  }
}
