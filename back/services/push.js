const webpush = require('web-push')
const { PushSubscription } = require('../models')

// Configure web-push
webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
)

const subscribeToPush = async (idUser, subscription) => {
  try {
    // Check if subscription already exists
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

const sendPushNotification = async (idUser, payload) => {
  try {
    const subscriptions = await PushSubscription.findAll({
      where: { idUser }
    })

    const payloadString = JSON.stringify(payload)

    const promises = subscriptions.map(sub => {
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
            // Subscription is invalid or expired, delete it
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
  subscribeToPush,
  unsubscribeFromPush,
  sendPushNotification
}
