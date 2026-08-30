'use strict'

const { Op } = require('sequelize')

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    const now = new Date()
    await queryInterface.bulkInsert('McpOAuthClients', [
      { clientId: 'cursor-desktop', label: 'Cursor', status: true, createdAt: now, updatedAt: now },
      { clientId: 'chatgpt', label: 'ChatGPT', status: true, createdAt: now, updatedAt: now },
      { clientId: 'claude-desktop', label: 'Claude Desktop', status: true, createdAt: now, updatedAt: now },
      { clientId: 'opencode', label: 'OpenCode', status: true, createdAt: now, updatedAt: now }
    ], {
      ignoreDuplicates: true
    })
  },

  async down (queryInterface) {
    await queryInterface.bulkDelete('McpOAuthClients', {
      clientId: { [Op.in]: ['cursor-desktop', 'chatgpt', 'claude-desktop', 'opencode'] }
    })
  }
}
