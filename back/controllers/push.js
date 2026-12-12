const { pushService } = require('../services')

const pushNotConfigured = (res) => {
  res.status(503).json({
    error: 'Las notificaciones push no están configuradas en el servidor.'
  })
}

const subscribe = async (req, res) => {
  if (!pushService.isPushConfigured()) {
    return pushNotConfigured(res)
  }

  try {
    const { idUser } = req.user
    const subscription = req.body
    await pushService.subscribeToPush(idUser, subscription)
    res.status(201).json({ message: 'Subscribed successfully' })
  } catch (error) {
    if (error.statusCode && error.statusCode < 500) {
      return res.status(error.statusCode).json({ error: error.message })
    }
    res.status(500).json({ error: 'Error subscribing to push' })
  }
}

const unsubscribe = async (req, res) => {
  try {
    const { idUser } = req.user
    const { endpoint } = req.body || {}
    await pushService.unsubscribeFromPush(idUser, endpoint)
    res.status(200).json({ message: 'Unsubscribed successfully' })
  } catch (error) {
    if (error.statusCode && error.statusCode < 500) {
      return res.status(error.statusCode).json({ error: error.message })
    }
    res.status(500).json({ error: 'Error unsubscribing from push' })
  }
}

const sendTestNotification = async (req, res) => {
  if (!pushService.isPushConfigured()) {
    return pushNotConfigured(res)
  }

  try {
    const { idUser } = req.user
    await pushService.sendPushNotification(idUser, {
      title: 'Prueba de notificación',
      body: '¡Si ves esto, las notificaciones funcionan!',
      icon: '/wallet.svg'
    })
    res.status(200).json({ message: 'Test notification sent' })
  } catch (error) {
    res.status(500).json({ error: 'Error sending test notification' })
  }
}

const getVapidPublicKey = (req, res) => {
  if (!pushService.isPushConfigured()) {
    return pushNotConfigured(res)
  }

  res.status(200).json({ publicKey: process.env.VAPID_PUBLIC_KEY })
}

module.exports = {
  subscribe,
  unsubscribe,
  sendTestNotification,
  getVapidPublicKey
}
