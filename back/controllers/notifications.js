const { notificationsService } = require('../services')
const { sendServiceError } = require('../helpers/httpError')

const getNotifications = async (req, res) => {
  try {
    const notifications = await notificationsService.getNotifications(req)
    res.status(200).json(notifications)
  } catch (error) {
    if (error.statusCode === 401) return res.status(401).json({ error: 'No autorizado' })
    sendServiceError(res, error, 'Error fetching notifications')
  }
}

const dispatchNotifications = async (req, res) => {
  try {
    const result = await notificationsService.dispatchNotifications(req)
    res.status(200).json(result)
  } catch (error) {
    if (error.statusCode === 401) return res.status(401).json({ error: 'No autorizado' })
    sendServiceError(res, error, 'Error sending notifications')
  }
}

module.exports = {
  getNotifications,
  dispatchNotifications
}
