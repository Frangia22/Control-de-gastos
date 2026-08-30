const { Category, WayToPay, UserWallet } = require('../models')
const { buildErrorResponse } = require('../helpers/mcpMessages')

function normalizeName (value) {
  return String(value || '').trim().toLowerCase()
}

function matchByName (items, name, labelKey = 'name') {
  const normalized = normalizeName(name)
  return items.filter((item) => normalizeName(item[labelKey]) === normalized)
}

function resolveUniqueMatch (items, name, errorCodes) {
  if (!name || !String(name).trim()) {
    return { error: buildErrorResponse(errorCodes.required || 'INVALID_REQUEST') }
  }

  const matches = matchByName(items, name)
  if (matches.length === 0) {
    return {
      error: buildErrorResponse(errorCodes.notFound, {
        messageArgs: [String(name).trim()]
      })
    }
  }
  if (matches.length > 1) {
    return {
      error: buildErrorResponse(errorCodes.ambiguous, {
        messageArgs: [String(name).trim()],
        options: matches.map((item) => ({ id: item.id, name: item.name }))
      })
    }
  }

  return {
    id: matches[0].id,
    name: matches[0].name
  }
}

async function resolveCategory (categoryName, categoryType) {
  const categories = await Category.findAll({
    where: { type: categoryType },
    attributes: ['id', 'name'],
    raw: true
  })

  return resolveUniqueMatch(categories, categoryName, {
    notFound: 'CATEGORY_NOT_FOUND',
    ambiguous: 'CATEGORY_AMBIGUOUS'
  })
}

async function resolveWayToPay (wayToPayName) {
  const ways = await WayToPay.findAll({
    where: { status: true },
    attributes: ['id', 'name'],
    raw: true
  })

  return resolveUniqueMatch(ways, wayToPayName, {
    notFound: 'WAY_TO_PAY_NOT_FOUND',
    ambiguous: 'WAY_TO_PAY_AMBIGUOUS'
  })
}

async function resolveWallet (idUser, walletName) {
  const wallets = await UserWallet.findAll({
    where: { idUser },
    attributes: ['id', 'name'],
    raw: true
  })

  const result = resolveUniqueMatch(wallets, walletName, {
    notFound: 'WALLET_NOT_FOUND',
    ambiguous: 'WALLET_AMBIGUOUS'
  })

  if (result.error) {
    result.error.options = wallets.map((wallet) => ({ id: wallet.id, name: wallet.name }))
  }

  return result
}

module.exports = {
  normalizeName,
  resolveCategory,
  resolveWayToPay,
  resolveWallet
}
