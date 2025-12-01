const { notificationsService } = require('../services')

const getNotifications = async (req, res) => {
  try {
    const notifications = await notificationsService.getNotifications(req)
    res.status(200).json(notifications)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching notifications' })
  }
}

module.exports = {
  getNotifications
}
