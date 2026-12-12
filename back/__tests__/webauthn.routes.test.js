const express = require('express')
const jwt = require('jsonwebtoken')

process.env.SESSION_SECRET = 'route-test-secret'

const webauthnRouter = require('../v1/routes/webauthn')
const webauthnService = require('../services/webauthn')
const { User } = require('../models')

const VERIFY_MESSAGE = 'No pudimos verificar tu huella. Ingresá con tu contraseña.'
const LIMIT_MESSAGE = 'Ya tenés 5 dispositivos con huella. Quitá uno desde Cuenta para agregar otro.'
const UNAVAILABLE_MESSAGE = 'El ingreso con huella no está disponible en este momento.'
const RATE_MESSAGE = 'Demasiados intentos. Esperá un momento y volvé a intentar.'

function listen (app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server))
  })
}

function bearer (idUser = 7) {
  const token = jwt.sign(
    { idUser, username: 'fran', rol: 'user', permissions: [] },
    process.env.SESSION_SECRET
  )
  return `Bearer ${token}`
}

function fail (statusCode, message, code) {
  const error = new Error(message)
  error.statusCode = statusCode
  if (code) error.code = code
  return error
}

describe('webauthn routes', () => {
  let server
  let base

  beforeAll(async () => {
    const app = express()
    app.use(express.json())
    app.use('/v1/auth/webauthn', webauthnRouter)
    server = await listen(app)
    base = `http://127.0.0.1:${server.address().port}/v1/auth/webauthn`
  })

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve))
  })

  beforeEach(() => {
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 7, status: true })
    webauthnRouter.authenticationRateLimit.reset()
    vi.spyOn(webauthnService, 'getConfig').mockReturnValue({
      enabled: true,
      rpID: 'localhost',
      rpName: 'Finance Tracking',
      origins: ['http://localhost:5173']
    })
    vi.spyOn(webauthnService, 'createRegistrationOptions').mockResolvedValue({
      challengeId: 'challenge-1',
      options: { challenge: 'abc' }
    })
    vi.spyOn(webauthnService, 'verifyRegistration').mockResolvedValue({
      id: 11,
      deviceLabel: 'Android',
      createdAt: '2026-03-01T00:00:00.000Z'
    })
    vi.spyOn(webauthnService, 'createAuthenticationOptions').mockResolvedValue({
      challengeId: 'challenge-1',
      options: { challenge: 'abc' }
    })
    vi.spyOn(webauthnService, 'verifyAuthentication').mockResolvedValue({
      token: 'jwt-token',
      decodedToken: { idUser: 7, username: 'fran' }
    })
    vi.spyOn(webauthnService, 'listCredentials').mockResolvedValue([
      { id: 4, deviceLabel: 'Android', createdAt: '2026-03-01T00:00:00.000Z', lastUsedAt: null }
    ])
    vi.spyOn(webauthnService, 'revokeCredential').mockResolvedValue({
      message: 'Dispositivo quitado'
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  async function request (path, { method = 'GET', token, body } = {}) {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: token } : {})
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    const payload = await response.json()
    return { status: response.status, payload, headers: response.headers }
  }

  it('GET /config devuelve solo enabled', async () => {
    webauthnService.getConfig.mockReturnValue({
      enabled: false,
      rpID: 'localhost',
      origins: ['http://localhost:5173'],
      rpName: 'Finance Tracking'
    })
    const http = await request('/config')
    expect(http.status).toBe(200)
    expect(http.payload).toEqual({ enabled: false })
  })

  it('exige JWT en el registro y rechaza un token inválido', async () => {
    const missing = await request('/registration/options', { method: 'POST', body: {} })
    expect(missing.status).toBe(401)
    expect(missing.payload).toEqual({ error: 'No hay token' })

    const invalid = await request('/registration/options', {
      method: 'POST',
      token: 'Bearer no-es-un-jwt',
      body: {}
    })
    expect(invalid.status).toBe(401)
    expect(invalid.payload).toEqual({ error: 'Token invalido' })
  })

  it('devuelve opciones de registro para el usuario del JWT', async () => {
    const http = await request('/registration/options', { method: 'POST', token: bearer(), body: {} })
    expect(http.status).toBe(200)
    expect(http.payload).toEqual({ challengeId: 'challenge-1', options: { challenge: 'abc' } })
    expect(webauthnService.createRegistrationOptions).toHaveBeenCalledWith(7)
  })

  it('verifica el registro con 201 y el límite con 409', async () => {
    const created = await request('/registration/verify', {
      method: 'POST',
      token: bearer(),
      body: { challengeId: 'challenge-1', response: { id: 'cred' }, deviceLabel: 'Android' }
    })
    expect(created.status).toBe(201)
    expect(created.payload).toEqual({
      id: 11,
      deviceLabel: 'Android',
      createdAt: '2026-03-01T00:00:00.000Z'
    })

    webauthnService.verifyRegistration.mockRejectedValue(fail(409, LIMIT_MESSAGE))
    const limited = await request('/registration/verify', {
      method: 'POST',
      token: bearer(),
      body: { challengeId: 'challenge-1', response: { id: 'cred' }, deviceLabel: 'Android' }
    })
    expect(limited.status).toBe(409)
    expect(limited.payload.message).toBe(LIMIT_MESSAGE)
  })

  it('responde 400 si el registro no es válido y 503 si la feature está apagada', async () => {
    webauthnService.verifyRegistration.mockRejectedValue(fail(400, 'No pudimos completar el registro. Volvé a intentarlo.'))
    const invalid = await request('/registration/verify', {
      method: 'POST',
      token: bearer(),
      body: { challengeId: 'challenge-1', response: {}, deviceLabel: 'Android' }
    })
    expect(invalid.status).toBe(400)

    webauthnService.createRegistrationOptions.mockRejectedValue(fail(503, UNAVAILABLE_MESSAGE, 'BIOMETRIC_UNAVAILABLE'))
    const unavailable = await request('/registration/options', { method: 'POST', token: bearer(), body: {} })
    expect(unavailable.status).toBe(503)
    expect(unavailable.payload).toEqual({
      error: 'BIOMETRIC_UNAVAILABLE',
      message: UNAVAILABLE_MESSAGE
    })
  })

  it('ingresa con biometría con la misma forma de sesión', async () => {
    const http = await request('/authentication/verify', {
      method: 'POST',
      body: { challengeId: 'challenge-1', response: { id: 'cred' } }
    })
    expect(http.status).toBe(200)
    expect(http.payload).toEqual({
      token: 'jwt-token',
      decodedToken: { idUser: 7, username: 'fran' }
    })
  })

  it('responde 401 genérico o 403 si el usuario está deshabilitado', async () => {
    webauthnService.verifyAuthentication.mockRejectedValueOnce(fail(401, VERIFY_MESSAGE))
    const denied = await request('/authentication/verify', {
      method: 'POST',
      body: { challengeId: 'challenge-1', response: { id: 'cred' } }
    })
    expect(denied.status).toBe(401)
    expect(denied.payload.message).toBe(VERIFY_MESSAGE)
    expect(denied.payload.error).toBe(VERIFY_MESSAGE)

    webauthnService.verifyAuthentication.mockRejectedValueOnce(fail(403, 'Usuario deshabilitado'))
    const disabled = await request('/authentication/verify', {
      method: 'POST',
      body: { challengeId: 'challenge-1', response: { id: 'cred' } }
    })
    expect(disabled.status).toBe(403)
    expect(disabled.payload).toEqual({
      error: 'Usuario deshabilitado',
      message: 'Usuario deshabilitado'
    })
  })

  it('lista y quita solo las credenciales del JWT', async () => {
    const list = await request('/credentials', { token: bearer(7) })
    expect(list.status).toBe(200)
    expect(list.payload).toEqual([
      { id: 4, deviceLabel: 'Android', createdAt: '2026-03-01T00:00:00.000Z', lastUsedAt: null }
    ])
    expect(webauthnService.listCredentials).toHaveBeenCalledWith(7)

    const removed = await request('/credentials/4', { method: 'DELETE', token: bearer(7) })
    expect(removed.status).toBe(200)
    expect(removed.payload).toEqual({ message: 'Dispositivo quitado' })
    expect(webauthnService.revokeCredential).toHaveBeenCalledWith(7, '4')

    webauthnService.revokeCredential.mockRejectedValue(fail(404, 'Dispositivo no encontrado'))
    const missing = await request('/credentials/99', { method: 'DELETE', token: bearer(7) })
    expect(missing.status).toBe(404)
  })

  it('limita a 10 ingresos por IP y no aplica ese límite al registro', async () => {
    for (let i = 0; i < 10; i += 1) {
      const allowed = await request('/authentication/options', { method: 'POST', body: {} })
      expect(allowed.status).toBe(200)
    }
    const blocked = await request('/authentication/options', { method: 'POST', body: {} })
    expect(blocked.status).toBe(429)
    expect(blocked.payload).toEqual({ error: 'RATE_LIMITED', message: RATE_MESSAGE })
    expect(blocked.headers.get('retry-after')).toMatch(/^[1-9]\d*$/)

    webauthnRouter.authenticationRateLimit.reset()
    for (let i = 0; i < 11; i += 1) {
      const registration = await request('/registration/options', {
        method: 'POST',
        token: bearer(),
        body: {}
      })
      expect(registration.status).toBe(200)
    }
  })
})
