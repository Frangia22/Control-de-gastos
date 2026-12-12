const { paymentStatusText } = require('../helpers/movementStatus')
const movementsService = require('./movements')
const savingsService = require('./savings')
const { findOwnMovement } = require('./mcpMovementLookup')
const budgetsService = require('./budgets')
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
        const userId = req.mcpUser?.idUser || req.user?.idUser
        movement = await movementsService.createMovement({
          date: payload.date,
          detail: payload.detail,
          amount: payload.amount,
          currencyCode: payload.currencyCode,
          idMovementType: operationType === 'income' ? 1 : 2,
          idWayToPay: payload.idWayToPay,
          idCategory: payload.idCategory,
          status: paymentStatusText(payload.status ?? true),
          reference: payload.reference,
          notes: payload.notes,
          sourceChannel: 'mcp'
        }, userId)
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
    case 'movement_update': {
      const idUser = req.mcpUser?.idUser || req.user?.idUser
      const movement = await findOwnMovement(idUser, payload.movementId)
      if (!movement) {
        throw createHttpError(getMcpMessage('MOVEMENT_NOT_FOUND'), 404, 'MOVEMENT_NOT_FOUND')
      }
      const allowed = ['amount', 'currencyCode', 'idCategory', 'idWayToPay', 'date', 'detail', 'status', 'reference', 'notes']
      const patch = {}
      for (const key of allowed) {
        if (payload.changes && Object.prototype.hasOwnProperty.call(payload.changes, key)) {
          patch[key] = payload.changes[key]
        }
      }
      if (typeof patch.status === 'boolean') patch.status = paymentStatusText(patch.status)
      const updated = await movementsService.updatedMovement(payload.movementId, patch, idUser)
      const updatedCount = Array.isArray(updated) ? updated[0] : updated
      if (!updatedCount) {
        throw createHttpError(getMcpMessage('MOVEMENT_NOT_FOUND'), 404, 'MOVEMENT_NOT_FOUND')
      }
      return {
        entity: 'movement',
        id: payload.movementId,
        message: getMcpMessage('MOVEMENT_UPDATED')
      }
    }
    case 'movement_delete': {
      const idUser = req.mcpUser?.idUser || req.user?.idUser
      const movement = await findOwnMovement(idUser, payload.movementId)
      if (!movement) {
        throw createHttpError(getMcpMessage('MOVEMENT_NOT_FOUND'), 404, 'MOVEMENT_NOT_FOUND')
      }
      const deleted = await movementsService.deleteMovement(String(movement.id), idUser)
      if (!deleted) {
        throw createHttpError(getMcpMessage('MOVEMENT_NOT_FOUND'), 404, 'MOVEMENT_NOT_FOUND')
      }
      return {
        entity: 'movement',
        id: movement.id,
        message: getMcpMessage('MOVEMENT_DELETED')
      }
    }
    case 'budget_upsert': {
      const idUser = req.mcpUser?.idUser || req.user?.idUser
      const budget = await budgetsService.upsertBudgetForUser(idUser, payload.idCategory, payload.amount)
      return {
        entity: 'budget',
        id: budget.id,
        message: getMcpMessage('BUDGET_SAVED')
      }
    }
    case 'wallet_create': {
      try {
        const wallet = await savingsService.createWallet(req, {
          name: payload.name,
          initialBalances: payload.initialBalances || []
        })
        return {
          entity: 'wallet',
          id: wallet.id,
          message: getMcpMessage('WALLET_CREATED')
        }
      } catch (error) {
        throw createHttpError(error.message || 'No se pudo crear la wallet.', error.statusCode || 400, 'INVALID_WALLET')
      }
    }
    default:
      throw createHttpError('Tipo de operación no soportado.', 400, 'INVALID_OPERATION')
  }
}

module.exports = {
  persistPendingOperation
}
