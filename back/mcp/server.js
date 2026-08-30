const { z } = require('zod')
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js')
const { StreamableHTTPServerTransport } = require('@modelcontextprotocol/sdk/server/streamableHttp.js')
const { proposeIncome } = require('./tools/proposeIncome')
const { proposeExpense } = require('./tools/proposeExpense')
const { proposeSavingsDeposit, proposeSavingsWithdrawal } = require('./tools/proposeSavingsDeposit')
const { confirmWrite } = require('./tools/confirmWrite')
const { listMovements, getMonthlySummary, getSavingsTotal } = require('./tools/readTools')

const movementInputSchema = {
  amount: z.number().positive(),
  currencyCode: z.string().optional(),
  categoryName: z.string(),
  wayToPayName: z.string(),
  date: z.string().optional(),
  detail: z.string().optional()
}

const savingsInputSchema = {
  walletName: z.string(),
  amount: z.number().positive(),
  currencyCode: z.string().optional(),
  date: z.string().optional(),
  notes: z.string().optional()
}

const MCP_CATALOG_TOOL_NAMES = [
  'proposeIncome',
  'proposeExpense',
  'proposeSavingsDeposit',
  'proposeSavingsWithdrawal',
  'confirmWrite',
  'listMovements',
  'getMonthlySummary',
  'getSavingsTotal'
]

function asToolResult (payload) {
  return {
    content: [{
      type: 'text',
      text: JSON.stringify(payload, null, 2)
    }],
    structuredContent: payload
  }
}

function createMcpServer (req) {
  const server = new McpServer({
    name: 'finance-tracking',
    version: '1.0.0'
  })

  server.registerTool('proposeIncome', {
    description: 'Propone un ingreso del flujo mensual (requiere confirmWrite).',
    inputSchema: movementInputSchema
  }, async (args) => asToolResult(await proposeIncome(req, args)))

  server.registerTool('proposeExpense', {
    description: 'Propone un egreso del flujo mensual (requiere confirmWrite).',
    inputSchema: movementInputSchema
  }, async (args) => asToolResult(await proposeExpense(req, args)))

  server.registerTool('proposeSavingsDeposit', {
    description: 'Propone un depósito en una wallet existente (requiere confirmWrite).',
    inputSchema: savingsInputSchema
  }, async (args) => asToolResult(await proposeSavingsDeposit(req, args)))

  server.registerTool('proposeSavingsWithdrawal', {
    description: 'Propone un retiro de una wallet existente (requiere confirmWrite).',
    inputSchema: savingsInputSchema
  }, async (args) => asToolResult(await proposeSavingsWithdrawal(req, args)))

  server.registerTool('confirmWrite', {
    description: 'Confirma y persiste la operación pendiente indicada.',
    inputSchema: {
      pendingOperationId: z.string().uuid()
    }
  }, async (args) => asToolResult(await confirmWrite(req, args)))

  server.registerTool('listMovements', {
    description: 'Lista los últimos 20 movimientos del flujo mensual.',
    inputSchema: {}
  }, async () => asToolResult(await listMovements(req)))

  server.registerTool('getMonthlySummary', {
    description: 'Resumen del mes calendario en curso (UTC) en ARS.',
    inputSchema: {
      month: z.number().optional(),
      year: z.number().optional()
    }
  }, async (args) => asToolResult(await getMonthlySummary(req, args)))

  server.registerTool('getSavingsTotal', {
    description: 'Total ahorrado consolidado en ARS.',
    inputSchema: {}
  }, async () => asToolResult(await getSavingsTotal(req)))

  return server
}

async function handleMcpRequest (req, res) {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  })
  const server = createMcpServer(req)
  await server.connect(transport)
  await transport.handleRequest(req, res, req.body)
}

module.exports = {
  createMcpServer,
  handleMcpRequest,
  MCP_CATALOG_TOOL_NAMES
}
