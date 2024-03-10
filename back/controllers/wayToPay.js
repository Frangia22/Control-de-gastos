const { wayToPaymentService } = require('../services')

const getAllPayments = async (req, res) => {
  try {
    const payments = await wayToPaymentService.getAllPayments()
    res.status(201).json(payments)
  } catch (error) {
    res.status(404).json({ error: 'Payment not found' })
  }
}
module.exports = {
  getAllPayments
}
