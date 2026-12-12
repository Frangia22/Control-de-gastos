const logger = require('../utils/winstonLogger')

const MAX_CLIENT_LENGTH = 80

// Marks a route as deprecated for the client and records every use, so the day it
// is removed is decided from the log (nobody has called it for a while) and not
// by guessing. The query string is left out and the client name is capped.
function legacyRoute (successor) {
  return function legacyRoute (req, res, next) {
    res.set('Deprecation', 'true')
    res.set('X-Legacy-Route', successor)
    res.set('Link', `<${successor}>; rel="successor-version"`)
    const path = String(req.originalUrl || req.url || '').split('?')[0]
    const client = String((req.headers && req.headers['user-agent']) || 'unknown').slice(0, MAX_CLIENT_LENGTH)
    logger.api.info(`Legacy route used: ${req.method} ${path} (use ${successor}) client=${client}`)
    next()
  }
}

module.exports = { legacyRoute }
