const { validateAccessToken } = require('../services/mcpOAuth')
const { getMcpMessage } = require('./mcpMessages')

async function mcpAuthMiddleware (req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: getMcpMessage('UNAUTHORIZED')
    })
  }

  const token = header.slice('Bearer '.length).trim()
  const context = await validateAccessToken(token)
  if (!context) {
    return res.status(401).json({
      error: 'TOKEN_INVALID',
      message: getMcpMessage('TOKEN_INVALID')
    })
  }

  req.mcpUser = { idUser: context.idUser }
  req.mcpAuth = context
  next()
}

module.exports = {
  mcpAuthMiddleware
}
