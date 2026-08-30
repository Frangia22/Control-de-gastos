const { getMcpSetup } = require('../services/mcpSetup')

const setup = async (req, res) => {
  try {
    const payload = await getMcpSetup(req)
    return res.json(payload)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

module.exports = {
  setup
}
