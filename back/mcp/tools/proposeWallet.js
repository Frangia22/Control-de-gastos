const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { validatePositiveAmount, validateCurrencyCode, validateWalletName } = require('../../helpers/savingsValidation')
const { buildErrorResponse } = require('../../helpers/mcpMessages')
const walletNaming = require('../../helpers/walletNaming')
const { createProposal } = require('../../services/mcpPendingOperations')

function formatAmount (amount) {
  return `$${Number(amount).toLocaleString('es-AR')}`
}

function walletError (error) {
  return {
    error: 'INVALID_WALLET',
    message: error.message || 'No se pudo crear la wallet.'
  }
}

async function proposeWallet (req, params) {
  const idUser = getAuthenticatedUserId(req)
  let name
  try {
    name = validateWalletName(params.name)
    await walletNaming.ensureUniqueWalletName(idUser, name)
  } catch (error) {
    return walletError(error)
  }

  const initialBalances = []
  for (const entry of params.initialBalances || []) {
    try {
      initialBalances.push({
        currencyCode: validateCurrencyCode(entry.currencyCode),
        amount: validatePositiveAmount(entry.amount, 'saldo inicial')
      })
    } catch (error) {
      return error.message && error.message.includes('moneda')
        ? buildErrorResponse('INVALID_CURRENCY')
        : walletError(error)
    }
  }

  const balanceText = initialBalances.length === 0
    ? 'sin saldo inicial'
    : `con saldo inicial de ${initialBalances.map((entry) => `${formatAmount(entry.amount)} ${entry.currencyCode}`).join(' y ')}`

  return createProposal({
    idUser,
    operationType: 'wallet_create',
    payload: { idUser, name, initialBalances },
    summaryEs: `Crear la wallet «${name}» ${balanceText}.`
  })
}

module.exports = {
  proposeWallet
}
