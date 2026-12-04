const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { resolveCurrencyCode } = require('../../helpers/currencyValidation')
const { validatePositiveAmount } = require('../../helpers/savingsValidation')
const { resolveWallet } = require('../../services/mcpEntityResolver')
const { createProposal } = require('../../services/mcpPendingOperations')
const mcpSavingsContext = require('../../services/mcpSavingsContext')
const { assertSufficientBalance } = require('../../helpers/walletBalances')
const { buildErrorResponse } = require('../../helpers/mcpMessages')

function formatCurrencySummary (amount, currencyCode) {
  return `$${Number(amount).toLocaleString('es-AR')} ${currencyCode}`
}

async function buildSavingsProposal (req, params, operationType) {
  const idUser = getAuthenticatedUserId(req)

  if (!params.walletName) {
    return buildErrorResponse('WALLET_NOT_FOUND', { messageArgs: [''] })
  }

  let amount
  try {
    amount = validatePositiveAmount(params.amount)
  } catch {
    return buildErrorResponse('INVALID_AMOUNT')
  }

  let currencyCode
  try {
    currencyCode = resolveCurrencyCode(params.currencyCode)
  } catch {
    return buildErrorResponse('INVALID_CURRENCY')
  }

  const wallet = await resolveWallet(idUser, params.walletName)
  if (wallet.error) return wallet.error

  if (operationType === 'savings_withdrawal') {
    const context = await mcpSavingsContext.loadWalletBalancesForMcp(wallet.id, idUser)
    try {
      assertSufficientBalance(context.balances, currencyCode, amount)
    } catch (error) {
      return buildErrorResponse('INSUFFICIENT_BALANCE', {
        messageArgs: [currencyCode, error.available ?? context.balances[currencyCode] ?? 0]
      })
    }
  }

  const date = params.date ? new Date(params.date) : new Date()
  const notes = params.notes || null
  const label = operationType === 'savings_deposit' ? 'Depósito' : 'Retiro'
  const summaryEs = `${label} de ${formatCurrencySummary(amount, currencyCode)} en wallet ${wallet.name}.`

  const payload = {
    amount,
    currencyCode,
    idUserWallet: wallet.id,
    walletName: wallet.name,
    date: date.toISOString(),
    notes,
    idUser
  }

  return createProposal({
    idUser,
    operationType,
    payload,
    summaryEs
  })
}

async function proposeSavingsDeposit (req, params) {
  return buildSavingsProposal(req, params, 'savings_deposit')
}

async function proposeSavingsWithdrawal (req, params) {
  return buildSavingsProposal(req, params, 'savings_withdrawal')
}

module.exports = {
  proposeSavingsDeposit,
  proposeSavingsWithdrawal
}
