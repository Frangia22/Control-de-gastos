const movementsService = require('./movements')
const savingsService = require('./savings')
const { loadWalletBalancesForMcp } = require('./mcpSavingsContext')
const { assertSufficientBalance } = require('../helpers/walletBalances')
const { getMcpMessage } = require('../helpers/mcpMessages')

function createHttpError (message, statusCode = 400, code = 'INVALID_REQUEST') {
  const error = new Error(message)
  error.statusCode = statusCode
  error.code = code
  return error
}

function movementErrorMessage (error) {
  const raw = error && error.message ? error.message : ''
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') {
      const text = Object.values(parsed).find((value) => typeof value === 'string')
      if (text) return text
    }
  } catch {
    // The service already threw a plain Spanish message.
  }
  return raw || 'No se pudo registrar el movimiento.'
}

async function persistPendingOperation (req, payload, operationType) {
  switch (operationType) {
    case 'income':
    case 'expense': {
      let movement
      try {
        movement = await movementsService.createMovement({
          date: payload.date,
          detail: payload.detail,
          amount: payload.amount,
          currencyCode: payload.currencyCode,
          idUser: req.mcpUser?.idUser || req.user?.idUser,
          idMovementType: operationType === 'income' ? 1 : 2,
          idWayToPay: payload.idWayToPay,
          idCategory: payload.idCategory,
          status: payload.status ?? true,
          reference: payload.reference,
          notes: payload.notes,
          sourceChannel: 'mcp'
        })
      } catch (error) {
        throw createHttpError(movementErrorMessage(error), 400, 'INVALID_MOVEMENT')
      }
      return {
        entity: 'movement',
        id: movement.id,
        message: operationType === 'income'
          ? getMcpMessage('INCOME_CONFIRMED')
          : getMcpMessage('EXPENSE_CONFIRMED')
      }
    }
    case 'savings_deposit':
    case 'savings_withdrawal': {
      if (operationType === 'savings_withdrawal') {
        const context = await loadWalletBalancesForMcp(payload.idUserWallet, payload.idUser)
        assertSufficientBalance(context.balances, payload.currencyCode, payload.amount)
      }

      const result = await savingsService.registerTransaction(req, payload.idUserWallet, {
        type: operationType === 'savings_deposit' ? 'deposit' : 'withdrawal',
        amount: payload.amount,
        currencyCode: payload.currencyCode,
        date: payload.date,
        notes: payload.notes,
        linkMonthlyFlow: false,
        sourceChannel: 'mcp'
      })

      return {
        entity: 'walletTransaction',
        id: result.transaction.id,
        message: operationType === 'savings_deposit'
          ? getMcpMessage('SAVINGS_DEPOSIT_CONFIRMED')
          : getMcpMessage('SAVINGS_WITHDRAWAL_CONFIRMED')
      }
    }
    case 'movement_update':
    case 'movement_delete':
    case 'budget_upsert':
    case 'wallet_create':
    default:
      throw createHttpError('Tipo de operación no soportado.', 400, 'INVALID_OPERATION')
  }
}

module.exports = {
  persistPendingOperation
}
