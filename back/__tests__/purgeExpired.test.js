const { Op } = require('sequelize')
const {
  McpOAuthAuthorizationCode,
  McpOAuthToken,
  McpPendingOperation,
  SentNotification,
  WebAuthnChallenge
} = require('../models')
const {
  purgeExpiredAuthData,
  startPurgeScheduler,
  BATCH_SIZE,
  REFRESH_RETENTION_MS,
  SENT_MARK_RETENTION_MS
} = require('../services/purgeExpired')

const NOW = new Date('2026-12-20T12:00:00Z')
const DAY = 24 * 60 * 60 * 1000

const spyAll = (counts = {}) => ({
  codes: vi.spyOn(McpOAuthAuthorizationCode, 'destroy').mockResolvedValue(counts.codes ?? 0),
  tokens: vi.spyOn(McpOAuthToken, 'destroy').mockResolvedValue(counts.tokens ?? 0),
  pending: vi.spyOn(McpPendingOperation, 'destroy').mockResolvedValue(counts.pending ?? 0),
  marks: vi.spyOn(SentNotification, 'destroy').mockResolvedValue(counts.marks ?? 0),
  challenges: vi.spyOn(WebAuthnChallenge, 'destroy').mockResolvedValue(counts.challenges ?? 0)
})

describe('purgeExpiredAuthData', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('deletes expired authorization codes and challenges, in bounded batches', async () => {
    const spies = spyAll({ codes: 3, challenges: 2 })

    const result = await purgeExpiredAuthData(NOW)

    expect(spies.codes).toHaveBeenCalledWith({
      where: { expiresAt: { [Op.lt]: new Date(NOW.getTime() - DAY) } },
      limit: BATCH_SIZE
    })
    expect(spies.challenges).toHaveBeenCalledWith({
      where: { expiresAt: { [Op.lt]: new Date(NOW.getTime() - DAY) } },
      limit: BATCH_SIZE
    })
    expect(result).toMatchObject({ authorizationCodes: 3, webAuthnChallenges: 2 })
  })

  it('keeps every OAuth token a refresh could still use or replay, and deletes only the ones past the refresh lifetime', async () => {
    const spies = spyAll({ tokens: 4 })

    const result = await purgeExpiredAuthData(NOW)

    // A refresh token lives 30 days from the row's creation, and a revoked row is
    // what detects a replayed token: keep both until that lifetime is over.
    expect(REFRESH_RETENTION_MS).toBeGreaterThan(30 * DAY)
    expect(spies.tokens).toHaveBeenCalledWith({
      where: { createdAt: { [Op.lt]: new Date(NOW.getTime() - REFRESH_RETENTION_MS) } },
      limit: BATCH_SIZE
    })
    expect(result.oauthTokens).toBe(4)
  })

  it('keeps confirmed pending operations as an audit trail', async () => {
    const spies = spyAll({ pending: 1 })

    await purgeExpiredAuthData(NOW)

    expect(spies.pending).toHaveBeenCalledWith({
      where: {
        status: { [Op.ne]: 'confirmed' },
        expiresAt: { [Op.lt]: new Date(NOW.getTime() - 7 * DAY) }
      },
      limit: BATCH_SIZE
    })
  })

  it('deletes the "already sent" marks once their month is long over, never sooner', async () => {
    const spies = spyAll({ marks: 5 })

    const result = await purgeExpiredAuthData(NOW)

    // An alert identifier carries its month (or day), so a mark only matters
    // inside that period. Two months of margin means it can never be sent twice.
    expect(SENT_MARK_RETENTION_MS).toBeGreaterThanOrEqual(62 * DAY)
    expect(spies.marks).toHaveBeenCalledWith({
      where: { sentAt: { [Op.lt]: new Date(NOW.getTime() - SENT_MARK_RETENTION_MS) } },
      limit: BATCH_SIZE
    })
    expect(result.sentNotifications).toBe(5)
  })

  it('keeps deleting while a batch comes back full, and stops at a bounded number of batches', async () => {
    const codes = vi.spyOn(McpOAuthAuthorizationCode, 'destroy')
      .mockResolvedValueOnce(BATCH_SIZE)
      .mockResolvedValueOnce(BATCH_SIZE)
      .mockResolvedValueOnce(7)
    vi.spyOn(McpOAuthToken, 'destroy').mockResolvedValue(BATCH_SIZE)
    vi.spyOn(McpPendingOperation, 'destroy').mockResolvedValue(0)
    vi.spyOn(SentNotification, 'destroy').mockResolvedValue(0)
    vi.spyOn(WebAuthnChallenge, 'destroy').mockResolvedValue(0)

    const result = await purgeExpiredAuthData(NOW)

    expect(codes).toHaveBeenCalledTimes(3)
    expect(result.authorizationCodes).toBe(BATCH_SIZE * 2 + 7)
    // Tokens always come back full: the loop must still end.
    expect(McpOAuthToken.destroy.mock.calls.length).toBeLessThanOrEqual(50)
  })

  it('does not stop at the first table that fails: the others still run and the failure is reported', async () => {
    const spies = spyAll({ tokens: 2 })
    spies.codes.mockRejectedValue(new Error('db down'))

    const result = await purgeExpiredAuthData(NOW)

    expect(spies.tokens).toHaveBeenCalled()
    expect(spies.challenges).toHaveBeenCalled()
    expect(result.oauthTokens).toBe(2)
    expect(result.failed).toEqual(['authorizationCodes'])
  })
})

describe('startPurgeScheduler', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('runs on every interval, survives a failing run, and can be stopped', async () => {
    vi.useFakeTimers()
    const run = vi.fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue({})
    const stop = startPurgeScheduler({ run, intervalMs: 1000, startDelayMs: 0 })

    await vi.advanceTimersByTimeAsync(0)
    expect(run).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(2000)
    expect(run).toHaveBeenCalledTimes(3)

    stop()
    await vi.advanceTimersByTimeAsync(5000)
    expect(run).toHaveBeenCalledTimes(3)
  })
})
