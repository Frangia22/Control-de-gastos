const crypto = require('crypto')
const {
  UserWallet,
  WalletInitialBalance,
  WalletTransaction,
  Movement,
  sequelize
} = require('../models')
const { ensureUniqueWalletName } = require('../helpers/walletNaming')
const { getAuthenticatedUserId } = require('../helpers/tenant')
const { paymentStatusText } = require('../helpers/movementStatus')
const {
  computeWalletBalances,
  getBalanceForCurrency,
  isWalletEmpty,
  assertSufficientBalance
} = require('../helpers/walletBalances')
const {
  validatePositiveAmount,
  validateWalletName,
  validateTransactionType,
  validateCurrencyCode,
  validateLinkMonthlyFlow
} = require('../helpers/savingsValidation')
const {
  cascadeDeleteWalletTransaction,
  propagateMonetaryUpdateFromWalletTransaction
} = require('../helpers/linkedMovementSync')
const { convertAmountToArs } = require('../helpers/currencyConversion')
const { getRatesForConversion } = require('../helpers/conversionContext')
const { SUPPORTED_CODES } = require('../helpers/currencyValidation')

const createHttpError = (message, statusCode) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

const loadWalletRecord = async (walletId, idUser, transaction, options = {}) => {
  const query = {
    where: { id: walletId, idUser },
    transaction
  }
  if (options.lock && transaction && transaction.LOCK) query.lock = transaction.LOCK.UPDATE
  const wallet = await UserWallet.findOne(query)
  if (!wallet) {
    throw createHttpError('Wallet no encontrada.', 404)
  }
  return wallet
}

const loadWalletBalances = async (walletId, idUser, transaction, options = {}) => {
  const wallet = await loadWalletRecord(walletId, idUser, transaction, options)
  const initialBalances = await WalletInitialBalance.findAll({
    where: { idUserWallet: walletId },
    transaction
  })
  const transactions = await WalletTransaction.findAll({
    where: { idUserWallet: walletId, idUser },
    order: [['date', 'DESC'], ['id', 'DESC']],
    transaction
  })
  return {
    wallet,
    initialBalances,
    transactions,
    balances: computeWalletBalances(initialBalances, transactions)
  }
}

// An edit may only make a currency's balance worse if it still ends up covered.
// Comparing the balances before and after (instead of re-checking one withdrawal)
// also catches lowering or removing a deposit that later withdrawals depend on,
// and moving a transaction to another currency.
const assertNoNewOverdraft = (balancesBefore, balancesAfter, currencyCodes) => {
  for (const code of new Set(currencyCodes)) {
    const before = getBalanceForCurrency(balancesBefore, code)
    const after = getBalanceForCurrency(balancesAfter, code)
    if (after < 0 && after < before) {
      throw createHttpError(`Saldo insuficiente en ${code}. El cambio dejaría la wallet en ${after}.`, 400)
    }
  }
}

const formatWalletResponse = async (walletContext, includeTransactions = false) => {
  const { wallet, balances, transactions } = walletContext
  const ratesResult = await getRatesForConversion()
  let totalConvertedArs = null
  let conversionAvailable = false

  if (ratesResult.ok) {
    conversionAvailable = true
    totalConvertedArs = Number(SUPPORTED_CODES.reduce((total, code) => {
      return total + convertAmountToArs(balances[code] || 0, code, ratesResult.rates)
    }, 0).toFixed(2))
  }

  const response = {
    id: wallet.id,
    idUser: wallet.idUser,
    name: wallet.name,
    idWalletPreset: wallet.idWalletPreset,
    balances: SUPPORTED_CODES.map((currencyCode) => ({
      currencyCode,
      amount: balances[currencyCode] || 0
    })),
    totalConvertedArs,
    conversionAvailable,
    createdAt: wallet.createdAt
  }

  if (includeTransactions) {
    response.transactions = transactions
  }

  return response
}

const createLinkedMovement = async ({
  idUser,
  walletTransactionType,
  amount,
  currencyCode,
  idCategory,
  idWayToPay,
  detail,
  date,
  transaction
}) => {
  const idMovementType = walletTransactionType === 'deposit' ? 2 : 1
  return Movement.create({
    idUser,
    amount,
    currencyCode,
    idMovementType,
    idCategory,
    idWayToPay,
    detail,
    date,
    status: paymentStatusText(true)
  }, { transaction })
}

const listWallets = async (req) => {
  const idUser = getAuthenticatedUserId(req)
  const wallets = await UserWallet.findAll({
    where: { idUser },
    order: [['name', 'ASC']]
  })

  return Promise.all(wallets.map(async (wallet) => {
    const context = await loadWalletBalances(wallet.id, idUser)
    return formatWalletResponse(context)
  }))
}

const getWalletById = async (req, walletId) => {
  const idUser = getAuthenticatedUserId(req)
  const context = await loadWalletBalances(walletId, idUser)
  return formatWalletResponse(context, true)
}

const createWallet = async (req, payload) => {
  const idUser = getAuthenticatedUserId(req)
  const name = validateWalletName(payload.name)
  const initialBalances = Array.isArray(payload.initialBalances) ? payload.initialBalances : []

  return sequelize.transaction(async (transaction) => {
    await ensureUniqueWalletName(idUser, name, null, transaction)

    const wallet = await UserWallet.create({
      idUser,
      name,
      idWalletPreset: payload.idWalletPreset || null
    }, { transaction })

    for (const entry of initialBalances) {
      const amount = validatePositiveAmount(entry.amount, 'saldo inicial')
      const currencyCode = validateCurrencyCode(entry.currencyCode)
      await WalletInitialBalance.create({
        idUserWallet: wallet.id,
        currencyCode,
        amount
      }, { transaction })
    }

    const context = await loadWalletBalances(wallet.id, idUser, transaction)
    return formatWalletResponse(context)
  })
}

const renameWallet = async (req, walletId, payload) => {
  const idUser = getAuthenticatedUserId(req)
  const name = validateWalletName(payload.name)

  return sequelize.transaction(async (transaction) => {
    const wallet = await loadWalletRecord(walletId, idUser, transaction)
    await ensureUniqueWalletName(idUser, name, wallet.id, transaction)
    await wallet.update({ name }, { transaction })
    const context = await loadWalletBalances(wallet.id, idUser, transaction)
    return formatWalletResponse(context)
  })
}

const deleteWallet = async (req, walletId) => {
  const idUser = getAuthenticatedUserId(req)

  return sequelize.transaction(async (transaction) => {
    const context = await loadWalletBalances(walletId, idUser, transaction, { lock: true })
    if (!isWalletEmpty(context.balances)) {
      throw createHttpError('No se puede eliminar una wallet con saldo. Vaciala antes de eliminarla.', 400)
    }

    const linkedTransactions = context.transactions.filter((tx) => tx.linkedMovementId)
    for (const walletTransaction of linkedTransactions) {
      await cascadeDeleteWalletTransaction(walletTransaction, transaction)
    }

    await WalletInitialBalance.destroy({
      where: { idUserWallet: walletId },
      transaction
    })
    await WalletTransaction.destroy({
      where: { idUserWallet: walletId, idUser },
      transaction
    })
    await context.wallet.destroy({ transaction })
    return { message: 'Wallet eliminada correctamente.' }
  })
}

const registerTransaction = async (req, walletId, payload) => {
  const idUser = getAuthenticatedUserId(req)
  const type = validateTransactionType(payload.type)
  const amount = validatePositiveAmount(payload.amount)
  const currencyCode = validateCurrencyCode(payload.currencyCode)
  const date = payload.date ? new Date(payload.date) : new Date()
  if (Number.isNaN(date.getTime())) throw createHttpError('La fecha no es válida', 400)
  if (payload.notes && String(payload.notes).length > 255) {
    throw createHttpError('Las notas no pueden superar 255 caracteres', 400)
  }
  validateLinkMonthlyFlow(payload)

  return sequelize.transaction(async (transaction) => {
    const context = await loadWalletBalances(walletId, idUser, transaction, { lock: true })

    if (type === 'withdrawal') {
      assertSufficientBalance(context.balances, currencyCode, amount)
    }

    let linkedMovementId = null
    if (payload.linkMonthlyFlow) {
      const movement = await createLinkedMovement({
        idUser,
        walletTransactionType: type,
        amount,
        currencyCode,
        idCategory: payload.idCategory,
        idWayToPay: payload.idWayToPay,
        detail: payload.detail || `Ahorro - ${type === 'deposit' ? 'depósito' : 'retiro'} ${context.wallet.name}`,
        date,
        transaction
      })
      linkedMovementId = movement.id
    }

    const walletTransaction = await WalletTransaction.create({
      idUser,
      idUserWallet: walletId,
      type,
      amount,
      currencyCode,
      date,
      linkedMovementId,
      notes: payload.notes || null,
      sourceChannel: payload.sourceChannel || 'web'
    }, { transaction })

    const updatedContext = await loadWalletBalances(walletId, idUser, transaction)
    return {
      transaction: walletTransaction,
      wallet: await formatWalletResponse(updatedContext)
    }
  })
}

const updateWalletTransaction = async (req, transactionId, payload) => {
  const idUser = getAuthenticatedUserId(req)

  return sequelize.transaction(async (transaction) => {
    const found = await WalletTransaction.findOne({
      where: { id: transactionId, idUser },
      transaction
    })
    if (!found) {
      throw createHttpError('Movimiento de ahorro no encontrado.', 404)
    }

    // Lock the wallet before deciding anything, and work on the row as the locked
    // read sees it, so two edits at once cannot both pass the balance check.
    const before = await loadWalletBalances(found.idUserWallet, idUser, transaction, { lock: true })
    const walletTransaction = before.transactions.find((entry) => entry.id === found.id)
    if (!walletTransaction) {
      throw createHttpError('Movimiento de ahorro no encontrado.', 404)
    }

    const updates = {}
    if (payload.amount !== undefined) {
      updates.amount = validatePositiveAmount(payload.amount)
    }
    if (payload.currencyCode !== undefined) {
      updates.currencyCode = validateCurrencyCode(payload.currencyCode)
    }
    if (payload.date !== undefined) updates.date = new Date(payload.date)
    if (payload.notes !== undefined) updates.notes = payload.notes

    const previousCurrency = walletTransaction.currencyCode
    const nextAmount = updates.amount ?? walletTransaction.amount
    const nextCurrency = updates.currencyCode ?? walletTransaction.currencyCode

    await walletTransaction.update(updates, { transaction })

    if (payload.syncLinkedMovement && walletTransaction.linkedMovementId) {
      await propagateMonetaryUpdateFromWalletTransaction(walletTransaction, {
        amount: nextAmount,
        currencyCode: nextCurrency
      }, transaction)
    }

    const context = await loadWalletBalances(walletTransaction.idUserWallet, idUser, transaction)
    assertNoNewOverdraft(before.balances, context.balances, [previousCurrency, nextCurrency])
    return {
      transaction: walletTransaction,
      wallet: await formatWalletResponse(context)
    }
  })
}

const deleteWalletTransaction = async (req, transactionId) => {
  const idUser = getAuthenticatedUserId(req)

  return sequelize.transaction(async (transaction) => {
    const found = await WalletTransaction.findOne({
      where: { id: transactionId, idUser },
      transaction
    })
    if (!found) {
      throw createHttpError('Movimiento de ahorro no encontrado.', 404)
    }

    const walletId = found.idUserWallet
    const before = await loadWalletBalances(walletId, idUser, transaction, { lock: true })
    const walletTransaction = before.transactions.find((entry) => entry.id === found.id)
    if (!walletTransaction) {
      throw createHttpError('Movimiento de ahorro no encontrado.', 404)
    }

    await cascadeDeleteWalletTransaction(walletTransaction, transaction)

    const context = await loadWalletBalances(walletId, idUser, transaction)
    assertNoNewOverdraft(before.balances, context.balances, [walletTransaction.currencyCode])
    return {
      message: 'Movimiento de ahorro eliminado.',
      wallet: await formatWalletResponse(context)
    }
  })
}

const transferBetweenWallets = async (req, payload) => {
  const idUser = getAuthenticatedUserId(req)
  const fromWalletId = Number(payload.fromWalletId)
  const toWalletId = Number(payload.toWalletId)
  const amount = validatePositiveAmount(payload.amount)
  const currencyCode = validateCurrencyCode(payload.currencyCode)
  const date = payload.date ? new Date(payload.date) : new Date()
  if (Number.isNaN(date.getTime())) throw createHttpError('La fecha no es válida', 400)
  validateLinkMonthlyFlow({
    linkMonthlyFlow: payload.linkMonthlyFlow,
    idCategory: payload.idCategoryExpense || payload.idCategory,
    idWayToPay: payload.idWayToPay
  })

  if (fromWalletId === toWalletId) {
    throw createHttpError('No se puede transferir a la misma wallet.', 400)
  }

  return sequelize.transaction(async (transaction) => {
    const orderedIds = [fromWalletId, toWalletId].sort((left, right) => left - right)
    const locked = {}
    for (const walletId of orderedIds) {
      locked[walletId] = await loadWalletBalances(walletId, idUser, transaction, { lock: true })
    }
    const fromContext = locked[fromWalletId]
    const toContext = locked[toWalletId]
    assertSufficientBalance(fromContext.balances, currencyCode, amount)

    const transferGroupId = crypto.randomUUID()
    let linkedMovementIds = []

    if (payload.linkMonthlyFlow) {
      const expenseCategory = payload.idCategoryExpense || payload.idCategory
      const incomeCategory = payload.idCategoryIncome || payload.idCategory
      if (!incomeCategory) {
        throw createHttpError('La categoría de ingreso es obligatoria para vincular la transferencia.', 400)
      }

      const expenseMovement = await createLinkedMovement({
        idUser,
        walletTransactionType: 'withdrawal',
        amount,
        currencyCode,
        idCategory: expenseCategory,
        idWayToPay: payload.idWayToPay,
        detail: payload.detailExpense || `Transferencia desde ${fromContext.wallet.name}`,
        date,
        transaction
      })
      const incomeMovement = await createLinkedMovement({
        idUser,
        walletTransactionType: 'deposit',
        amount,
        currencyCode,
        idCategory: incomeCategory,
        idWayToPay: payload.idWayToPay,
        detail: payload.detailIncome || `Transferencia hacia ${toContext.wallet.name}`,
        date,
        transaction
      })
      linkedMovementIds = [expenseMovement.id, incomeMovement.id]

      await WalletTransaction.create({
        idUser,
        idUserWallet: fromWalletId,
        type: 'withdrawal',
        amount,
        currencyCode,
        date,
        linkedMovementId: expenseMovement.id,
        transferGroupId,
        notes: payload.notes || null
      }, { transaction })

      await WalletTransaction.create({
        idUser,
        idUserWallet: toWalletId,
        type: 'deposit',
        amount,
        currencyCode,
        date,
        linkedMovementId: incomeMovement.id,
        transferGroupId,
        notes: payload.notes || null
      }, { transaction })
    } else {
      await WalletTransaction.create({
        idUser,
        idUserWallet: fromWalletId,
        type: 'withdrawal',
        amount,
        currencyCode,
        date,
        transferGroupId,
        notes: payload.notes || null
      }, { transaction })

      await WalletTransaction.create({
        idUser,
        idUserWallet: toWalletId,
        type: 'deposit',
        amount,
        currencyCode,
        date,
        transferGroupId,
        notes: payload.notes || null
      }, { transaction })
    }

    const updatedFrom = await loadWalletBalances(fromWalletId, idUser, transaction)
    const updatedTo = await loadWalletBalances(toWalletId, idUser, transaction)

    return {
      transferGroupId,
      linkedMovementIds,
      monthlyFlowLinked: Boolean(payload.linkMonthlyFlow),
      fromWallet: await formatWalletResponse(updatedFrom),
      toWallet: await formatWalletResponse(updatedTo)
    }
  })
}

const getSavingsTotal = async (req) => {
  const idUser = getAuthenticatedUserId(req)
  const wallets = await listWallets(req)
  const ratesResult = await getRatesForConversion()

  if (!ratesResult.ok) {
    return {
      conversionStatus: 'unavailable',
      conversionMessage: 'No se pudieron calcular los totales convertidos.',
      savingsTotalArs: null
    }
  }

  const savingsTotalArs = Number(wallets.reduce((total, wallet) => {
    return total + (wallet.totalConvertedArs || 0)
  }, 0).toFixed(2))

  return {
    conversionStatus: 'ok',
    savingsTotalArs,
    walletsCount: wallets.length
  }
}

module.exports = {
  listWallets,
  getWalletById,
  createWallet,
  renameWallet,
  deleteWallet,
  registerTransaction,
  updateWalletTransaction,
  deleteWalletTransaction,
  transferBetweenWallets,
  getSavingsTotal,
  loadWalletBalances,
  computeWalletBalances
}
