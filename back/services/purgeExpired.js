const { Op } = require('sequelize')
const {
  McpOAuthAuthorizationCode,
  McpOAuthToken,
  McpPendingOperation,
  SentNotification,
  WebAuthnChallenge
} = require('../models')
const logger = require('../utils/winstonLogger')

const DAY_MS = 24 * 60 * 60 * 1000

const BATCH_SIZE = 500
// A table that keeps returning full batches must not hold the process forever.
const MAX_BATCHES = 20
const RUN_EVERY_MS = 6 * 60 * 60 * 1000
const FIRST_RUN_DELAY_MS = 60 * 1000

// An authorization code or challenge is useless once it expires; a day of margin
// keeps clock differences between instances from deleting a live one.
const SHORT_LIVED_GRACE_MS = DAY_MS
// A refresh token lives 30 days from the row's creation, and a revoked row is what
// detects a replayed refresh token. Keep rows past that lifetime (plus a day).
const REFRESH_RETENTION_MS = 31 * DAY_MS
// Pending write operations that were never confirmed are noise after a week.
// Confirmed ones are kept: they are the record of what the assistant changed.
const UNCONFIRMED_OPERATION_GRACE_MS = 7 * DAY_MS

// A "sent" mark only matters inside the month (or day) its alert identifier names,
// so after two months it can never stop a duplicate; keeping it only grows the table.
const SENT_MARK_RETENTION_MS = 62 * DAY_MS

const before = (now, ms) => new Date(now.getTime() - ms)

const PURGES = [
  {
    name: 'authorizationCodes',
    model: McpOAuthAuthorizationCode,
    where: (now) => ({ expiresAt: { [Op.lt]: before(now, SHORT_LIVED_GRACE_MS) } })
  },
  {
    name: 'webAuthnChallenges',
    model: WebAuthnChallenge,
    where: (now) => ({ expiresAt: { [Op.lt]: before(now, SHORT_LIVED_GRACE_MS) } })
  },
  {
    name: 'oauthTokens',
    model: McpOAuthToken,
    where: (now) => ({ createdAt: { [Op.lt]: before(now, REFRESH_RETENTION_MS) } })
  },
  {
    name: 'sentNotifications',
    model: SentNotification,
    where: (now) => ({ sentAt: { [Op.lt]: before(now, SENT_MARK_RETENTION_MS) } })
  },
  {
    name: 'pendingOperations',
    model: McpPendingOperation,
    where: (now) => ({
      status: { [Op.ne]: 'confirmed' },
      expiresAt: { [Op.lt]: before(now, UNCONFIRMED_OPERATION_GRACE_MS) }
    })
  }
]

// Deletes in small batches so a big backlog never holds a long lock.
const purgeInBatches = async (model, where) => {
  let total = 0
  for (let batch = 0; batch < MAX_BATCHES; batch += 1) {
    const deleted = await model.destroy({ where, limit: BATCH_SIZE })
    total += deleted
    if (deleted < BATCH_SIZE) break
  }
  return total
}

// One table failing never stops the others: report it and keep going.
const purgeExpiredAuthData = async (now = new Date()) => {
  const result = { failed: [] }
  for (const purge of PURGES) {
    try {
      result[purge.name] = await purgeInBatches(purge.model, purge.where(now))
    } catch (error) {
      result[purge.name] = 0
      result.failed.push(purge.name)
      logger.api.error(`Purging ${purge.name} failed: ${error.message}`)
    }
  }
  return result
}

const startPurgeScheduler = ({
  run = purgeExpiredAuthData,
  intervalMs = RUN_EVERY_MS,
  startDelayMs = FIRST_RUN_DELAY_MS
} = {}) => {
  const runSafely = async () => {
    try {
      await run()
    } catch (error) {
      logger.api.error(`Expired data purge failed: ${error.message}`)
    }
  }
  // unref: the timers never keep the process alive on their own.
  const first = setTimeout(runSafely, startDelayMs)
  const repeat = setInterval(runSafely, intervalMs)
  first.unref()
  repeat.unref()
  return () => {
    clearTimeout(first)
    clearInterval(repeat)
  }
}

module.exports = {
  purgeExpiredAuthData,
  startPurgeScheduler,
  BATCH_SIZE,
  MAX_BATCHES,
  REFRESH_RETENTION_MS,
  SENT_MARK_RETENTION_MS
}
