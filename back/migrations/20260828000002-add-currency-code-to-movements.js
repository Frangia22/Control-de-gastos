'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    const [columns] = await queryInterface.sequelize.query(`
      SELECT CHARACTER_SET_NAME AS charsetName, COLLATION_NAME AS collationName
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'Currencies'
        AND COLUMN_NAME = 'code'
    `)
    const charsetName = columns[0] && columns[0].charsetName
    const collationName = columns[0] && columns[0].collationName
    if (!/^[A-Za-z0-9_]+$/.test(charsetName) || !/^[A-Za-z0-9_]+$/.test(collationName)) {
      throw new Error('No se pudo leer el charset de Currencies.code')
    }

    // Movements keeps the collation it was created with. On MariaDB that is
    // utf8mb4_unicode_ci, while a new Currencies.code uses utf8mb4_uca1400_ai_ci.
    // A varchar foreign key requires the same collation, so this column copies it.
    await queryInterface.sequelize.query(`
      ALTER TABLE \`Movements\`
        ADD COLUMN \`currencyCode\` VARCHAR(3)
          CHARACTER SET ${charsetName}
          COLLATE ${collationName}
          NOT NULL DEFAULT 'ARS',
        ADD CONSTRAINT \`Movements_currencyCode_foreign_idx\`
          FOREIGN KEY (\`currencyCode\`) REFERENCES \`Currencies\` (\`code\`)
          ON UPDATE CASCADE ON DELETE RESTRICT
    `)
  },

  async down (queryInterface) {
    await queryInterface.removeColumn('Movements', 'currencyCode')
  }
}
