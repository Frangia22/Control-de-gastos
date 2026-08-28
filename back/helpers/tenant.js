function getAuthenticatedUserId (req) {
  if (!req.user || req.user.idUser == null) {
    const error = new Error('Unauthorized')
    error.statusCode = 401
    throw error
  }
  return req.user.idUser
}

module.exports = {
  getAuthenticatedUserId
}
