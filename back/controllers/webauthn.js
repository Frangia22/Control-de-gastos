const webauthnService = require('../services/webauthn')

function sendError (res, error) {
  if (!error || !error.statusCode) {
    return res.status(500).json({ error: 'Error interno del servidor' })
  }
  return res.status(error.statusCode).json({
    error: error.code || error.message,
    message: error.message
  })
}

const getConfig = (req, res) => {
  const config = webauthnService.getConfig()
  res.status(200).json({ enabled: Boolean(config.enabled) })
}

const registrationOptions = async (req, res) => {
  try {
    const result = await webauthnService.createRegistrationOptions(req.user.idUser)
    res.status(200).json(result)
  } catch (error) {
    sendError(res, error)
  }
}

const registrationVerify = async (req, res) => {
  try {
    const result = await webauthnService.verifyRegistration(req.user.idUser, req.body || {})
    res.status(201).json(result)
  } catch (error) {
    sendError(res, error)
  }
}

const authenticationOptions = async (req, res) => {
  try {
    const result = await webauthnService.createAuthenticationOptions()
    res.status(200).json(result)
  } catch (error) {
    sendError(res, error)
  }
}

const authenticationVerify = async (req, res) => {
  try {
    const result = await webauthnService.verifyAuthentication(req.body || {})
    res.status(200).json(result)
  } catch (error) {
    sendError(res, error)
  }
}

const listCredentials = async (req, res) => {
  try {
    const result = await webauthnService.listCredentials(req.user.idUser)
    res.status(200).json(result)
  } catch (error) {
    sendError(res, error)
  }
}

const revokeCredential = async (req, res) => {
  try {
    const result = await webauthnService.revokeCredential(req.user.idUser, req.params.id)
    res.status(200).json(result)
  } catch (error) {
    sendError(res, error)
  }
}

module.exports = {
  getConfig,
  registrationOptions,
  registrationVerify,
  authenticationOptions,
  authenticationVerify,
  listCredentials,
  revokeCredential
}
