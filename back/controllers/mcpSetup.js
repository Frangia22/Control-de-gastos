const { getMcpSetup } = require('../services/mcpSetup')
const { describeError } = require('../helpers/publicError')

const setup = async (req, res) => {
  try {
    const payload = await getMcpSetup(req)
    return res.json(payload)
  } catch (error) {
    const { status, message } = describeError(error, 'Load MCP setup')
    return res.status(status).json({ message })
  }
}

module.exports = {
  setup
}
