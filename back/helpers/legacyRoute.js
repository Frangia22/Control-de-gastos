function legacyRoute (successor) {
  return function legacyRoute (req, res, next) {
    res.set('Deprecation', 'true')
    res.set('X-Legacy-Route', successor)
    res.set('Link', `<${successor}>; rel="successor-version"`)
    next()
  }
}

module.exports = { legacyRoute }
