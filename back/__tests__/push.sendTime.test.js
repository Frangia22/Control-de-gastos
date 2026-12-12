const webpush = require('web-push')
const logger = require('../utils/winstonLogger')
const { PushSubscription } = require('../models')
const { sendPushNotification } = require('../services/push')

const subscription = (endpoint) => ({
  endpoint,
  p256dh: 'p256dh-key',
  auth: 'auth-key',
  destroy: vi.fn().mockResolvedValue(undefined)
})

describe('sendPushNotification', () => {
  beforeEach(() => {
    vi.stubEnv('VAPID_SUBJECT', 'mailto:ops@example.com')
    vi.stubEnv('VAPID_PUBLIC_KEY', 'public')
    vi.stubEnv('VAPID_PRIVATE_KEY', 'private')
    vi.spyOn(webpush, 'setVapidDetails').mockImplementation(() => {})
    vi.spyOn(webpush, 'sendNotification').mockResolvedValue({})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('never posts to a stored endpoint that is no longer allowed, and forgets it', async () => {
    const internal = subscription('http://169.254.169.254/latest/meta-data')
    const lookalike = subscription('https://fcm.googleapis.com.evil.example/send')
    const legit = subscription('https://fcm.googleapis.com/fcm/send/abc')
    vi.spyOn(PushSubscription, 'findAll').mockResolvedValue([internal, lookalike, legit])

    await sendPushNotification(7, { title: 'Hola' })

    expect(webpush.sendNotification).toHaveBeenCalledOnce()
    expect(webpush.sendNotification.mock.calls[0][0].endpoint).toBe('https://fcm.googleapis.com/fcm/send/abc')
    expect(internal.destroy).toHaveBeenCalledOnce()
    expect(lookalike.destroy).toHaveBeenCalledOnce()
    expect(legit.destroy).not.toHaveBeenCalled()
  })

  it('leaves a trace of each subscription it drops, with the host and never the full endpoint', async () => {
    vi.spyOn(logger.api, 'info').mockImplementation(() => {})
    const internal = subscription('http://169.254.169.254/latest/meta-data/secret-token')
    vi.spyOn(PushSubscription, 'findAll').mockResolvedValue([internal])

    await sendPushNotification(7, { title: 'Hola' })

    expect(logger.api.info).toHaveBeenCalledOnce()
    const [message] = logger.api.info.mock.calls[0]
    expect(message).toContain('169.254.169.254')
    expect(message).not.toContain('secret-token')
  })

  it('still forgets a subscription the push service reports as gone', async () => {
    const gone = subscription('https://fcm.googleapis.com/fcm/send/gone')
    webpush.sendNotification.mockRejectedValue({ statusCode: 410 })
    vi.spyOn(PushSubscription, 'findAll').mockResolvedValue([gone])

    await sendPushNotification(7, { title: 'Hola' })

    expect(gone.destroy).toHaveBeenCalledOnce()
  })
})
