const { Op } = require('sequelize')
const simpleWebAuthn = require('@simplewebauthn/server')
const { isoBase64URL, isoUint8Array } = require('@simplewebauthn/server/helpers')

const lib = {
  generateRegistrationOptions: (...args) => simpleWebAuthn.generateRegistrationOptions(...args),
  verifyRegistrationResponse: (...args) => simpleWebAuthn.verifyRegistrationResponse(...args),
  generateAuthenticationOptions: (...args) => simpleWebAuthn.generateAuthenticationOptions(...args),
  verifyAuthenticationResponse: (...args) => simpleWebAuthn.verifyAuthenticationResponse(...args)
}
const { WebAuthnCredential, WebAuthnChallenge, User } = require('../models')
const { buildSessionForUser } = require('./auth')

const CHALLENGE_TTL_MS = 5 * 60 * 1000
const MAX_ACTIVE_CREDENTIALS = 5
const VERIFY_MESSAGE = 'No pudimos verificar tu huella. Ingresá con tu contraseña.'
const REGISTRATION_FAILURE = 'No pudimos completar el registro. Volvé a intentarlo.'
const LIMIT_MESSAGE = 'Ya tenés 5 dispositivos con huella. Quitá uno desde Cuenta para agregar otro.'
const UNAVAILABLE_MESSAGE = 'El ingreso con huella no está disponible en este momento.'

function fail (statusCode, message, code) {
  const error = new Error(message)
  error.statusCode = statusCode
  if (code) error.code = code
  return error
}

function getConfig () {
  const rpID = (process.env.WEBAUTHN_RP_ID || '').trim()
  const origins = (process.env.WEBAUTHN_ORIGINS || '').split(/\s+/).filter(Boolean)
  const rpName = (process.env.WEBAUTHN_RP_NAME || '').trim() || 'Finance Tracking'
  return {
    enabled: Boolean(rpID && origins.length),
    rpID,
    rpName,
    origins
  }
}

function assertEnabled () {
  const config = getConfig()
  if (!config.enabled) {
    throw fail(503, UNAVAILABLE_MESSAGE, 'BIOMETRIC_UNAVAILABLE')
  }
  return config
}

function parseTransports (value) {
  if (Array.isArray(value)) return value
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function normalizeLabel (deviceLabel) {
  const label = String(deviceLabel || '').trim().slice(0, 64)
  return label || 'Dispositivo'
}

function affectedRows (result) {
  return Array.isArray(result) ? result[0] : result
}

function isUniqueConstraintError (error) {
  return error?.name === 'SequelizeUniqueConstraintError'
}

async function deleteExpiredChallenges () {
  await WebAuthnChallenge.destroy({
    where: { expiresAt: { [Op.lt]: new Date() } }
  })
}

async function consumeChallenge ({ challengeId, purpose, idUser }) {
  const now = new Date()
  const where = {
    id: challengeId,
    purpose,
    usedAt: null,
    expiresAt: { [Op.gt]: now }
  }
  if (purpose === 'registration') where.idUser = idUser

  const affected = affectedRows(await WebAuthnChallenge.update({ usedAt: now }, { where }))
  if (!affected) {
    if (purpose === 'registration') {
      throw fail(400, REGISTRATION_FAILURE)
    }
    throw fail(401, VERIFY_MESSAGE)
  }

  const challenge = await WebAuthnChallenge.findByPk(challengeId)
  if (!challenge) {
    throw purpose === 'registration'
      ? fail(400, REGISTRATION_FAILURE)
      : fail(401, VERIFY_MESSAGE)
  }
  return challenge
}

async function assertCredentialCapacity (idUser) {
  const active = await WebAuthnCredential.count({
    where: { idUser, revokedAt: null }
  })
  if (active >= MAX_ACTIVE_CREDENTIALS) {
    throw fail(409, LIMIT_MESSAGE)
  }
}

async function createRegistrationOptions (idUser) {
  const config = assertEnabled()
  await assertCredentialCapacity(idUser)

  const user = await User.findByPk(idUser, { attributes: ['id', 'username'] })
  if (!user) throw fail(401, 'Usuario no encontrado')

  const active = await WebAuthnCredential.findAll({
    where: { idUser, revokedAt: null },
    attributes: ['credentialId', 'transports']
  })

  await deleteExpiredChallenges()

  const options = await lib.generateRegistrationOptions({
    rpName: config.rpName,
    rpID: config.rpID,
    userName: user.username,
    userID: isoUint8Array.fromUTF8String(String(idUser)),
    attestationType: 'none',
    excludeCredentials: active.map((row) => ({
      id: row.credentialId,
      transports: parseTransports(row.transports)
    })),
    authenticatorSelection: {
      authenticatorAttachment: 'platform',
      residentKey: 'required',
      userVerification: 'required'
    }
  })

  const challenge = await WebAuthnChallenge.create({
    challenge: options.challenge,
    purpose: 'registration',
    idUser,
    expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS)
  })

  return { challengeId: challenge.id, options }
}

async function verifyRegistration (idUser, { challengeId, response, deviceLabel }) {
  const config = assertEnabled()
  await assertCredentialCapacity(idUser)
  const challenge = await consumeChallenge({
    challengeId,
    purpose: 'registration',
    idUser
  })

  let verification
  try {
    verification = await lib.verifyRegistrationResponse({
      response,
      expectedChallenge: challenge.challenge,
      expectedOrigin: config.origins,
      expectedRPID: config.rpID,
      requireUserVerification: true
    })
  } catch {
    throw fail(400, REGISTRATION_FAILURE)
  }

  if (!verification?.verified || !verification.registrationInfo?.credential) {
    throw fail(400, REGISTRATION_FAILURE)
  }

  const credential = verification.registrationInfo.credential
  const existing = await WebAuthnCredential.findOne({
    where: { credentialId: credential.id }
  })
  if (existing) throw fail(400, REGISTRATION_FAILURE)

  let created
  try {
    created = await WebAuthnCredential.create({
      idUser,
      credentialId: credential.id,
      publicKey: typeof credential.publicKey === 'string'
        ? credential.publicKey
        : isoBase64URL.fromBuffer(credential.publicKey),
      counter: credential.counter,
      transports: JSON.stringify(credential.transports || []),
      deviceLabel: normalizeLabel(deviceLabel)
    })
  } catch (error) {
    if (isUniqueConstraintError(error)) throw fail(400, REGISTRATION_FAILURE)
    throw error
  }

  return {
    id: created.id,
    deviceLabel: created.deviceLabel,
    createdAt: created.createdAt
  }
}

async function createAuthenticationOptions () {
  const config = assertEnabled()
  await deleteExpiredChallenges()

  const options = await lib.generateAuthenticationOptions({
    rpID: config.rpID,
    userVerification: 'required',
    allowCredentials: []
  })

  const challenge = await WebAuthnChallenge.create({
    challenge: options.challenge,
    purpose: 'authentication',
    idUser: null,
    expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS)
  })

  return { challengeId: challenge.id, options }
}

async function verifyAuthentication ({ challengeId, response }) {
  const config = assertEnabled()
  const challenge = await consumeChallenge({
    challengeId,
    purpose: 'authentication'
  })

  const credential = await WebAuthnCredential.findOne({
    where: { credentialId: response?.id, revokedAt: null }
  })
  if (!credential) throw fail(401, VERIFY_MESSAGE)

  let verification
  try {
    verification = await lib.verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge.challenge,
      expectedOrigin: config.origins,
      expectedRPID: config.rpID,
      credential: {
        id: credential.credentialId,
        publicKey: isoBase64URL.toBuffer(credential.publicKey),
        counter: Number(credential.counter),
        transports: parseTransports(credential.transports)
      },
      requireUserVerification: true
    })
  } catch {
    throw fail(401, VERIFY_MESSAGE)
  }

  if (!verification?.verified) throw fail(401, VERIFY_MESSAGE)

  const newCounter = Number(verification.authenticationInfo.newCounter)
  const storedCounter = Number(credential.counter)
  if (newCounter > 0 && newCounter <= storedCounter) {
    throw fail(401, VERIFY_MESSAGE)
  }

  const user = await User.findByPk(credential.idUser, {
    attributes: ['id', 'username', 'status'],
    include: [{ association: 'Rol', attributes: ['id', 'rolName'] }]
  })
  if (!user) throw fail(401, VERIFY_MESSAGE)
  if (!user.status) throw fail(403, 'Usuario deshabilitado')

  await credential.update({
    counter: newCounter,
    lastUsedAt: new Date()
  })

  return buildSessionForUser(user)
}

async function listCredentials (idUser) {
  assertEnabled()
  const rows = await WebAuthnCredential.findAll({
    where: { idUser, revokedAt: null },
    attributes: ['id', 'deviceLabel', 'createdAt', 'lastUsedAt'],
    order: [['createdAt', 'DESC']]
  })
  return rows.map((row) => ({
    id: row.id,
    deviceLabel: row.deviceLabel,
    createdAt: row.createdAt,
    lastUsedAt: row.lastUsedAt
  }))
}

async function revokeCredential (idUser, id) {
  assertEnabled()
  const credential = await WebAuthnCredential.findOne({
    where: { id, idUser, revokedAt: null }
  })
  if (!credential) throw fail(404, 'Dispositivo no encontrado')
  await credential.update({ revokedAt: new Date() })
  return { message: 'Dispositivo quitado' }
}

module.exports = {
  lib,
  getConfig,
  createRegistrationOptions,
  verifyRegistration,
  createAuthenticationOptions,
  verifyAuthentication,
  listCredentials,
  revokeCredential
}
