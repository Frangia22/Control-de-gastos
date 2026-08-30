const mcpReads = require('../../services/mcpReads')

module.exports = {
  listMovements: (req) => mcpReads.listMovements(req),
  getMonthlySummary: (req, params) => mcpReads.getMonthlySummary(req, params),
  getSavingsTotal: (req) => mcpReads.getSavingsTotalMcp(req)
}
