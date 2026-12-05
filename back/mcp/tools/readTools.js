const mcpReads = require('../../services/mcpReads')

module.exports = {
  listMovements: (req, params) => mcpReads.listMovements(req, params),
  getMonthlySummary: (req, params) => mcpReads.getMonthlySummary(req, params),
  getCategoryBreakdown: (req, params) => mcpReads.getCategoryBreakdown(req, params),
  getSavingsTotal: (req) => mcpReads.getSavingsTotalMcp(req),
  listCategories: (req, params) => mcpReads.listCategories(req, params),
  listWaysToPay: (req) => mcpReads.listWaysToPay(req),
  listWallets: (req) => mcpReads.listWallets(req),
  getYearSummary: (req, params) => mcpReads.getYearSummary(req, params),
  getBudgetStatus: (req, params) => mcpReads.getBudgetStatus(req, params),
  listWalletTransactions: (req, params) => mcpReads.listWalletTransactions(req, params)
}
