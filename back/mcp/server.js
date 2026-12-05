const { z } = require('zod')
const { MOVEMENT_OPTIONAL_TEXT_MAX } = require('../helpers/validations')
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js')
const { StreamableHTTPServerTransport } = require('@modelcontextprotocol/sdk/server/streamableHttp.js')
const { proposeIncome } = require('./tools/proposeIncome')
const { proposeMovementUpdate, proposeMovementStatus } = require('./tools/proposeMovementUpdate')
const { proposeMovementDelete } = require('./tools/proposeMovementDelete')
const { proposeBudget } = require('./tools/proposeBudget')
const { proposeWallet } = require('./tools/proposeWallet')
const { proposeExpense } = require('./tools/proposeExpense')
const { proposeSavingsDeposit, proposeSavingsWithdrawal } = require('./tools/proposeSavingsDeposit')
const { confirmWrite } = require('./tools/confirmWrite')
const {
  listMovements,
  getMonthlySummary,
  getCategoryBreakdown,
  getSavingsTotal,
  listCategories,
  listWaysToPay,
  listWallets,
  getYearSummary,
  getBudgetStatus,
  listWalletTransactions
} = require('./tools/readTools')

const movementInputSchema = {
  amount: z.number().positive(),
  currencyCode: z.string().optional(),
  categoryName: z.string(),
  wayToPayName: z.string(),
  date: z.string().optional(),
  detail: z.string().optional(),
  status: z.boolean({ error: 'El estado tiene que ser verdadero o falso.' }).optional(),
  reference: z.string().max(MOVEMENT_OPTIONAL_TEXT_MAX, {
    error: `La referencia debe tener entre 3 y ${MOVEMENT_OPTIONAL_TEXT_MAX} caracteres`
  }).optional(),
  notes: z.string().max(MOVEMENT_OPTIONAL_TEXT_MAX, {
    error: `Las notas deben tener entre 3 y ${MOVEMENT_OPTIONAL_TEXT_MAX} caracteres`
  }).optional()
}

const movementDeleteSchema = {
  movementId: z.number().int().positive()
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
  'proposeMovementUpdate',
  'proposeMovementStatus',
  'proposeMovementDelete',
  'proposeBudget',
  'proposeWallet',
  'proposeSavingsDeposit',
  'proposeSavingsWithdrawal',
  'confirmWrite',
  'listMovements',
  'getMonthlySummary',
  'getCategoryBreakdown',
  'getSavingsTotal',
  'listCategories',
  'listWaysToPay',
  'listWallets',
  'getYearSummary',
  'getBudgetStatus',
  'listWalletTransactions'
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
    description: 'Propone un ingreso del flujo mensual (requiere confirmWrite). status es opcional y por defecto queda pagado. reference y notes son opcionales, hasta 255 caracteres.',
    inputSchema: movementInputSchema
  }, async (args) => asToolResult(await proposeIncome(req, args)))

  server.registerTool('proposeExpense', {
    description: 'Propone un egreso del flujo mensual (requiere confirmWrite). status es opcional y por defecto queda pagado. reference y notes son opcionales, hasta 255 caracteres.',
    inputSchema: movementInputSchema
  }, async (args) => asToolResult(await proposeExpense(req, args)))

  server.registerTool('proposeMovementUpdate', {
    description: 'Propone corregir un movimiento del usuario (requiere confirmWrite). movementId es obligatorio y hace falta al menos un dato a cambiar.',
    inputSchema: {
      movementId: z.number().int().positive(),
      amount: z.number().positive().optional(),
      currencyCode: z.string().optional(),
      categoryName: z.string().optional(),
      wayToPayName: z.string().optional(),
      date: z.string().optional(),
      detail: z.string().optional(),
      status: z.boolean({ error: 'El estado tiene que ser verdadero o falso.' }).optional(),
      reference: z.string().max(MOVEMENT_OPTIONAL_TEXT_MAX).optional(),
      notes: z.string().max(MOVEMENT_OPTIONAL_TEXT_MAX).optional()
    }
  }, async (args) => asToolResult(await proposeMovementUpdate(req, args)))

  server.registerTool('proposeMovementStatus', {
    description: 'Propone marcar un movimiento como pagado o pendiente (requiere confirmWrite).',
    inputSchema: {
      movementId: z.number().int().positive(),
      status: z.boolean({ error: 'El estado tiene que ser verdadero o falso.' })
    }
  }, async (args) => asToolResult(await proposeMovementStatus(req, args)))

  server.registerTool('proposeMovementDelete', {
    description: 'Propone borrar un movimiento del usuario (requiere confirmWrite). No se puede deshacer.',
    inputSchema: movementDeleteSchema
  }, async (args) => asToolResult(await proposeMovementDelete(req, args)))

  server.registerTool('proposeBudget', {
    description: 'Propone crear o cambiar el presupuesto de una categoría de egreso (requiere confirmWrite). El monto es en ARS.',
    inputSchema: {
      categoryName: z.string(),
      amount: z.number().positive()
    }
  }, async (args) => asToolResult(await proposeBudget(req, args)))

  server.registerTool('proposeWallet', {
    description: 'Propone crear una wallet del usuario, con saldos iniciales opcionales (requiere confirmWrite).',
    inputSchema: {
      name: z.string(),
      initialBalances: z.array(z.object({
        currencyCode: z.string(),
        amount: z.number().positive()
      })).optional()
    }
  }, async (args) => asToolResult(await proposeWallet(req, args)))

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
    description: 'Lista movimientos del flujo mensual. Sin filtros devuelve los últimos 20. Acepta from, to, type, categoryName, status, currencyCode, limit (máximo 100) y offset. Cada ítem incluye id, status, reference y notes.',
    inputSchema: {
      from: z.string().optional(),
      to: z.string().optional(),
      type: z.enum(['income', 'expense']).optional(),
      categoryName: z.string().optional(),
      status: z.boolean({ error: 'El estado tiene que ser verdadero o falso.' }).optional(),
      currencyCode: z.string().optional(),
      limit: z.number().int().positive().max(100).optional(),
      offset: z.number().int().min(0).optional()
    }
  }, async (args) => asToolResult(await listMovements(req, args)))

  server.registerTool('getMonthlySummary', {
    description: 'Resumen en ARS de un mes calendario UTC. Sin month ni year usa el mes en curso.',
    inputSchema: {
      month: z.number().int().min(1).max(12).optional(),
      year: z.number().int().optional()
    }
  }, async (args) => asToolResult(await getMonthlySummary(req, args)))

  server.registerTool('getCategoryBreakdown', {
    description: 'Agrupa ingresos o egresos por categoría entre dos fechas UTC. Sin fechas usa el mes en curso. type es income o expense, por defecto expense.',
    inputSchema: {
      from: z.string().optional(),
      to: z.string().optional(),
      type: z.enum(['income', 'expense']).optional()
    }
  }, async (args) => asToolResult(await getCategoryBreakdown(req, args)))

  server.registerTool('getSavingsTotal', {
    description: 'Total ahorrado consolidado en ARS.',
    inputSchema: {}
  }, async () => asToolResult(await getSavingsTotal(req)))

  server.registerTool('listCategories', {
    description: 'Lista las categorías de ingresos y egresos. type es opcional: income o expense.',
    inputSchema: {
      type: z.enum(['income', 'expense']).optional()
    }
  }, async (args) => asToolResult(await listCategories(req, args)))

  server.registerTool('listWaysToPay', {
    description: 'Lista los medios de pago activos.',
    inputSchema: {}
  }, async () => asToolResult(await listWaysToPay(req)))

  server.registerTool('listWallets', {
    description: 'Lista las wallets de ahorro del usuario con saldo por moneda.',
    inputSchema: {}
  }, async () => asToolResult(await listWallets(req)))

  server.registerTool('getYearSummary', {
    description: 'Totales en ARS de los 12 meses de un año calendario UTC. Sin year usa el año en curso.',
    inputSchema: {
      year: z.number().int().optional()
    }
  }, async (args) => asToolResult(await getYearSummary(req, args)))

  server.registerTool('getBudgetStatus', {
    description: 'Compara cada presupuesto con lo gastado en esa categoría durante un mes UTC. Sin month ni year usa el mes en curso.',
    inputSchema: {
      month: z.number().int().min(1).max(12).optional(),
      year: z.number().int().optional()
    }
  }, async (args) => asToolResult(await getBudgetStatus(req, args)))

  server.registerTool('listWalletTransactions', {
    description: 'Lista depósitos y retiros de las wallets del usuario. walletName es opcional. limit máximo 50.',
    inputSchema: {
      walletName: z.string().optional(),
      limit: z.number().int().positive().max(50).optional()
    }
  }, async (args) => asToolResult(await listWalletTransactions(req, args)))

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
  MCP_CATALOG_TOOL_NAMES,
  movementInputSchema,
  movementDeleteSchema
}
