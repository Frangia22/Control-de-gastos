const { currenciesService } = require('../services')

const getAllCurrencies = async (req, res) => {
  try {
    const currencies = await currenciesService.getAllCurrencies()
    res.status(200).json(currencies)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching currencies' })
  }
}

module.exports = {
  getAllCurrencies
}
