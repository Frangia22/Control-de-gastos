const { WayToPay } = require('../models')
const getAllPayments = async () => {
  try {
    const wayToPay = await WayToPay.findAll({
      attributes: ['id', 'name']
    })
    return wayToPay
  } catch (error) {
    throw new Error(error)
  }
}
module.exports = {
  getAllPayments
}
