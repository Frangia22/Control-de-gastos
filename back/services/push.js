const webpush = require('web-push')
const { PushSubscription } = require('../models')
const { assertPushEndpoint } = require('../helpers/pushEndpoint')
const { httpError } = require('../helpers/httpError')
const logger = require('../utils/winstonLogger')

let vapidInitialized = false

const isPushConfigured = () => Boolean(
  process.env.VAPID_SUBJECT &&
  process.env.VAPID_PUBLIC_KEY &&
  process.env.VAPID_PRIVATE_KEY
)

const ensureVapidConfigured = () => {
  if (!isPushConfigured()) {
    return false
  }
  if (!vapidInitialized) {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT,
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    )
    vapidInitialized = true
  }
  return true
}

const subscribeToPush = async (idUser, subscription) => {
  if (!ensureVapidConfigured()) {
    throw new Error('Push notifications no están configuradas (VAPID).')
  }

  assertPushEndpoint(subscription && subscription.endpoint)
  if (!subscription.keys || !subscription.keys.p256dh || !subscription.keys.auth) {
    throw httpError('Faltan las claves de la suscripción', 400)
  }

  try {
    const existing = await PushSubscription.findOne({
      where: {
        idUser,
        endpoint: subscription.endpoint
      }
    })

    if (!existing) {
      await PushSubscription.create({
        idUser,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth
      })
    }
    return { message: 'Subscribed successfully' }
  } catch (error) {
    throw new Error('Error subscribing to push notifications')
  }
}

const unsubscribeFromPush = async (idUser, endpoint) => {
  if (!endpoint) throw httpError('Falta el endpoint', 400)
  try {
    await PushSubscription.destroy({
      where: {
        idUser,
        endpoint
      }
    })
    return { message: 'Unsubscribed successfully' }
  } catch (error) {
    throw new Error('Error unsubscribing from push notifications')
  }
}

const hostOf = (endpoint) => {
  try {
    return new URL(endpoint).hostname
  } catch (error) {
    return 'invalid endpoint'
  }
}

const sendPushNotification = async (idUser, payload) => {
  if (!ensureVapidConfigured()) {
    return { message: 'Push notifications disabled' }
  }

  try {
    const subscriptions = await PushSubscription.findAll({
      where: { idUser }
    })

    const payloadString = JSON.stringify(payload)

    const promises = subscriptions.map(sub => {
      // Subscriptions saved before the endpoint check existed may point anywhere.
      // The server must never post to them, so they are dropped instead of sent.
      try {
        assertPushEndpoint(sub.endpoint)
      } catch (error) {
        // The host is enough to trace a mistaken change of the allow-list; the
        // full endpoint is a capability URL and stays out of the log.
        logger.api.info(`Push subscription dropped, host not allowed: ${hostOf(sub.endpoint)}`)
        return sub.destroy()
      }

      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth
        }
      }

      return webpush.sendNotification(pushSubscription, payloadString)
        .catch(err => {
          if (err.statusCode === 410 || err.statusCode === 404) {
            return sub.destroy()
          }
          console.error('Error sending push notification', err)
        })
    })

    await Promise.all(promises)
    return { message: 'Notifications sent' }
  } catch (error) {
    console.error('Error sending push notifications', error)
  }
}

module.exports = {
  isPushConfigured,
  subscribeToPush,
  unsubscribeFromPush,
  sendPushNotification
}
