const jwt = require('jsonwebtoken')

function optionalWebAuth (req, res, next) {
  const header = req.headers.authorization
  const queryToken = req.query.access_token
  const token = header?.startsWith('Bearer ')
    ? header.slice('Bearer '.length)
    : queryToken

  if (token) {
    try {
      req.user = jwt.verify(token, process.env.SESSION_SECRET)
    } catch {
      req.user = null
    }
  }
  next()
}

module.exports = {
  optionalWebAuth
}
