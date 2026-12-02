const crypto = require('crypto')
const express = require('express')
const bcrypt = require('bcryptjs')
const { Op } = require('sequelize')

process.env.SESSION_SECRET = 'spec-e2e-secret'
process.env.EXPIRES_IN_TOKEN = '7d'

const {
  User,
  Permission,
  WebAuthnCredential,
  WebAuthnChallenge
} = require('../models')
const webauthnRouter = require('../v1/routes/webauthn')
const { singIn } = require('../services/auth')

const RP_ID = 'localhost'
const ORIGIN = 'http://localhost:5173'
const VERIFY_MESSAGE = 'No pudimos verificar tu huella. Ingresá con tu contraseña.'
const LIMIT_MESSAGE = 'Ya tenés 5 dispositivos con huella. Quitá uno desde Cuenta para agregar otro.'
const UNAVAILABLE_MESSAGE = 'El ingreso con huella no está disponible en este momento.'
const RATE_MESSAGE = 'Demasiados intentos. Esperá un momento y volvé a intentar.'

const b64u = (buf) => Buffer.from(buf).toString('base64url')
const sha256 = (data) => crypto.createHash('sha256').update(data).digest()

function head (major, n) {
  if (n < 24) return Buffer.from([(major << 5) | n])
  if (n < 256) return Buffer.from([(major << 5) | 24, n])
  return Buffer.from([(major << 5) | 25, n >> 8, n & 255])
}
function cbor (value) {
  if (typeof value === 'number') return value >= 0 ? head(0, value) : head(1, -1 - value)
  if (typeof value === 'string') {
    const bytes = Buffer.from(value, 'utf8')
    return Buffer.concat([head(3, bytes.length), bytes])
  }
  if (Buffer.isBuffer(value)) return Buffer.concat([head(2, value.length), value])
  if (value instanceof Map) {
    return Buffer.concat([head(5, value.size), ...[...value].flatMap(([k, v]) => [cbor(k), cbor(v)])])
  }
  throw new Error('unsupported cbor value')
}

function counterBytes (n) {
  const buf = Buffer.alloc(4)
  buf.writeUInt32BE(n)
  return buf
}

// Minimal software platform authenticator (ES256, "none" attestation).
function createAuthenticator () {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' })
  const jwk = publicKey.export({ format: 'jwk' })
  const credentialId = crypto.randomBytes(32)
  const cose = cbor(new Map([
    [1, 2], [3, -7], [-1, 1],
    [-2, Buffer.from(jwk.x, 'base64url')],
    [-3, Buffer.from(jwk.y, 'base64url')]
  ]))

  return {
    id: b64u(credentialId),
    register (options, { origin = ORIGIN, rpId = RP_ID, flags = 0x45, counter = 0 } = {}) {
      const authData = Buffer.concat([
        sha256(rpId), Buffer.from([flags]), counterBytes(counter),
        Buffer.alloc(16), Buffer.from([0, credentialId.length]),
        credentialId, cose
      ])
      const clientData = JSON.stringify({ type: 'webauthn.create', challenge: options.challenge, origin, crossOrigin: false })
      const attestationObject = cbor(new Map([['fmt', 'none'], ['attStmt', new Map()], ['authData', authData]]))
      return {
        id: b64u(credentialId),
        rawId: b64u(credentialId),
        type: 'public-key',
        response: { clientDataJSON: b64u(clientData), attestationObject: b64u(attestationObject), transports: ['internal'] },
        clientExtensionResults: {},
        authenticatorAttachment: 'platform'
      }
    },
    assert (options, { origin = ORIGIN, rpId = RP_ID, flags = 0x05, counter = 1, id = b64u(credentialId) } = {}) {
      const authData = Buffer.concat([sha256(rpId), Buffer.from([flags]), counterBytes(counter)])
      const clientData = Buffer.from(JSON.stringify({ type: 'webauthn.get', challenge: options.challenge, origin, crossOrigin: false }))
      const signature = crypto.sign('sha256', Buffer.concat([authData, sha256(clientData)]), privateKey)
      return {
        id,
        rawId: id,
        type: 'public-key',
        response: {
          clientDataJSON: b64u(clientData),
          authenticatorData: b64u(authData),
          signature: b64u(signature),
          userHandle: b64u('7')
        },
        clientExtensionResults: {},
        authenticatorAttachment: 'platform'
      }
    }
  }
}

function matches (row, where) {
  return Object.entries(where).every(([key, expected]) => {
    const actual = row[key]
    if (expected === null) return actual === null || actual === undefined
    if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
      if (expected[Op.gt] !== undefined) return actual > expected[Op.gt]
      if (expected[Op.lt] !== undefined) return actual < expected[Op.lt]
      return false
    }
    // eslint-disable-next-line eqeqeq
    return actual == expected
  })
}

describe('spec 005 end-to-end probes (real @simplewebauthn/server, in-memory models)', () => {
  let db
  let server
  let base
  let nextId

  const bearer = (idUser) => `Bearer ${require('jsonwebtoken').sign(
    { idUser, username: db.users[idUser].username, rol: 'user', permissions: ['viewMovements'] },
    process.env.SESSION_SECRET
  )}`

  async function call (method, path, { body, auth, headers = {} } = {}) {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(auth ? { authorization: auth } : {}),
        ...headers
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    const text = await response.text()
    let json = null
    try { json = JSON.parse(text) } catch { /* not json */ }
    return { status: response.status, json, headers: response.headers, text }
  }

  async function register (idUser, authenticator, extra = {}) {
    const opts = await call('POST', '/registration/options', { auth: bearer(idUser) })
    if (opts.status !== 200) return { opts }
    const verify = await call('POST', '/registration/verify', {
      auth: bearer(idUser),
      body: {
        challengeId: opts.json.challengeId,
        response: authenticator.register(opts.json.options, extra.register),
        deviceLabel: extra.deviceLabel || 'Android'
      }
    })
    return { opts, verify }
  }

  async function signIn (authenticator, assertOptions = {}, mutate = (body) => body) {
    webauthnRouter.authenticationRateLimit.reset()
    const opts = await call('POST', '/authentication/options')
    const body = mutate({
      challengeId: opts.json.challengeId,
      response: authenticator.assert(opts.json.options, assertOptions)
    })
    return { opts, result: await call('POST', '/authentication/verify', { body }) }
  }

  beforeAll(async () => {
    const app = express()
    app.set('trust proxy', true)
    app.use(express.json())
    app.use('/v1/auth/webauthn', webauthnRouter)
    await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve) })
    base = `http://127.0.0.1:${server.address().port}/v1/auth/webauthn`
  })

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve))
  })

  beforeEach(() => {
    process.env.WEBAUTHN_RP_ID = RP_ID
    process.env.WEBAUTHN_ORIGINS = `${ORIGIN} https://finanzas.ejemplo.com`
    delete process.env.WEBAUTHN_RP_NAME
    webauthnRouter.authenticationRateLimit.reset()
    nextId = 100
    db = {
      creds: [],
      challenges: [],
      users: {
        7: { id: 7, username: 'fran', status: true, Rol: { id: 2, rolName: 'user' } },
        8: { id: 8, username: 'otra', status: true, Rol: { id: 2, rolName: 'user' } }
      }
    }
    const withUpdate = (row) => {
      row.update = async (values) => { Object.assign(row, values); return row }
      return row
    }
    vi.spyOn(User, 'findByPk').mockImplementation(async (id) => db.users[id] || null)
    vi.spyOn(Permission, 'findAll').mockResolvedValue([{ name: 'viewMovements' }])
    vi.spyOn(WebAuthnCredential, 'count').mockImplementation(async ({ where }) => db.creds.filter((r) => matches(r, where)).length)
    vi.spyOn(WebAuthnCredential, 'findAll').mockImplementation(async ({ where }) => db.creds.filter((r) => matches(r, where)))
    vi.spyOn(WebAuthnCredential, 'findOne').mockImplementation(async ({ where }) => db.creds.find((r) => matches(r, where)) || null)
    vi.spyOn(WebAuthnCredential, 'create').mockImplementation(async (data) => {
      if (db.creds.some((r) => r.credentialId === data.credentialId)) {
        const error = new Error('Validation error')
        error.name = 'SequelizeUniqueConstraintError'
        throw error
      }
      const row = withUpdate({ id: nextId++, createdAt: new Date(), lastUsedAt: null, revokedAt: null, ...data })
      db.creds.push(row)
      return row
    })
    vi.spyOn(WebAuthnChallenge, 'destroy').mockImplementation(async ({ where }) => {
      const before = db.challenges.length
      db.challenges = db.challenges.filter((r) => !matches(r, where))
      return before - db.challenges.length
    })
    vi.spyOn(WebAuthnChallenge, 'create').mockImplementation(async (data) => {
      const row = { id: crypto.randomUUID(), usedAt: null, ...data }
      db.challenges.push(row)
      return row
    })
    vi.spyOn(WebAuthnChallenge, 'update').mockImplementation(async (values, { where }) => {
      const rows = db.challenges.filter((r) => matches(r, where))
      rows.forEach((r) => Object.assign(r, values))
      return [rows.length]
    })
    vi.spyOn(WebAuthnChallenge, 'findByPk').mockImplementation(async (id) => db.challenges.find((r) => r.id === id) || null)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  // ---- RF-1 -----------------------------------------------------------------
  describe('RF-1 feature off', () => {
    it.each([
      ['both missing', {}],
      ['only RP id', { WEBAUTHN_RP_ID: 'localhost', WEBAUTHN_ORIGINS: '' }],
      ['only origins', { WEBAUTHN_RP_ID: '', WEBAUTHN_ORIGINS: ORIGIN }],
      ['blank values', { WEBAUTHN_RP_ID: '  ', WEBAUTHN_ORIGINS: '   ' }]
    ])('answers enabled:false and 503 everywhere else (%s)', async (_name, env) => {
      process.env.WEBAUTHN_RP_ID = ''
      process.env.WEBAUTHN_ORIGINS = ''
      Object.assign(process.env, env)

      const config = await call('GET', '/config')
      expect(config.status).toBe(200)
      expect(config.json).toEqual({ enabled: false })

      const auth = bearer(7)
      const calls = [
        ['POST', '/registration/options', { auth }],
        ['POST', '/registration/verify', { auth, body: {} }],
        ['POST', '/authentication/options', {}],
        ['POST', '/authentication/verify', { body: {} }],
        ['GET', '/credentials', { auth }],
        ['DELETE', '/credentials/1', { auth }]
      ]
      for (const [method, path, options] of calls) {
        const res = await call(method, path, options)
        expect(res.status, `${method} ${path}`).toBe(503)
        expect(res.json, `${method} ${path}`).toEqual({ error: 'BIOMETRIC_UNAVAILABLE', message: UNAVAILABLE_MESSAGE })
      }
    })

    it('answers enabled:true when configured', async () => {
      expect((await call('GET', '/config')).json).toEqual({ enabled: true })
    })
  })

  // ---- RF-3 / RNF-1 --------------------------------------------------------
  describe('registration', () => {
    it('requires a JWT', async () => {
      expect((await call('POST', '/registration/options')).status).toBe(401)
      expect((await call('POST', '/registration/verify', { body: {} })).status).toBe(401)
      expect((await call('GET', '/credentials')).status).toBe(401)
      expect((await call('DELETE', '/credentials/1')).status).toBe(401)
    })

    it('asks for a platform authenticator, resident key and required user verification', async () => {
      const { opts } = await register(7, createAuthenticator())
      expect(opts.status).toBe(200)
      const { options } = opts.json
      expect(options.authenticatorSelection).toMatchObject({
        authenticatorAttachment: 'platform',
        residentKey: 'required',
        userVerification: 'required'
      })
      expect(options.rp.id).toBe(RP_ID)
      expect(options.attestation).toBe('none')
      const stored = db.challenges[0]
      expect(stored.purpose).toBe('registration')
      expect(stored.idUser).toBe(7)
      expect(stored.expiresAt.getTime() - Date.now()).toBeGreaterThan(4 * 60 * 1000)
      expect(stored.expiresAt.getTime() - Date.now()).toBeLessThanOrEqual(5 * 60 * 1000)
    })

    it('stores only id, public key, counter, transports and label for the JWT user; list hides secrets', async () => {
      const device = createAuthenticator()
      const { verify } = await register(7, device, { deviceLabel: 'x'.repeat(100) })
      expect(verify.status).toBe(201)
      expect(Object.keys(verify.json).sort()).toEqual(['createdAt', 'deviceLabel', 'id'])
      expect(verify.json.deviceLabel.length).toBeLessThanOrEqual(64)
      expect(db.creds).toHaveLength(1)
      expect(db.creds[0]).toMatchObject({ idUser: 7, credentialId: device.id, counter: 0 })
      expect(JSON.parse(db.creds[0].transports)).toEqual(['internal'])
      expect(db.creds[0].publicKey).toBeTruthy()

      const list = await call('GET', '/credentials', { auth: bearer(7) })
      expect(list.status).toBe(200)
      expect(list.json).toHaveLength(1)
      expect(Object.keys(list.json[0]).sort()).toEqual(['createdAt', 'deviceLabel', 'id', 'lastUsedAt'])
      expect(list.text).not.toContain(db.creds[0].publicKey)
      expect(list.text).not.toContain(device.id)
    })

    it('rejects a sixth active credential with 409 and the exact message; revoked ones do not count', async () => {
      for (let i = 0; i < 5; i++) {
        expect((await register(7, createAuthenticator())).verify.status).toBe(201)
      }
      const sixthOptions = await call('POST', '/registration/options', { auth: bearer(7) })
      expect(sixthOptions.status).toBe(409)
      expect(sixthOptions.json.message).toBe(LIMIT_MESSAGE)

      // a challenge issued earlier cannot be used to bypass the limit
      db.creds[0].revokedAt = new Date()
      const opts = await call('POST', '/registration/options', { auth: bearer(7) })
      expect(opts.status).toBe(200)
      const sixthDevice = createAuthenticator()
      const first = await call('POST', '/registration/verify', {
        auth: bearer(7),
        body: { challengeId: opts.json.challengeId, response: sixthDevice.register(opts.json.options), deviceLabel: 'iPhone' }
      })
      expect(first.status).toBe(201)
      const second = await register(7, createAuthenticator())
      expect(second.opts.status).toBe(409)
      expect(second.opts.json.message).toBe(LIMIT_MESSAGE)
    })

    it('rejects registration with a reused, expired, unknown, foreign-user or wrong-purpose challenge with 400', async () => {
      const device = createAuthenticator()
      const opts = await call('POST', '/registration/options', { auth: bearer(7) })
      const body = { challengeId: opts.json.challengeId, response: device.register(opts.json.options), deviceLabel: 'A' }

      // other user
      const foreign = await call('POST', '/registration/verify', { auth: bearer(8), body })
      expect(foreign.status).toBe(400)
      expect(db.creds).toHaveLength(0)

      // happy, then reuse
      expect((await call('POST', '/registration/verify', { auth: bearer(7), body })).status).toBe(201)
      expect((await call('POST', '/registration/verify', { auth: bearer(7), body })).status).toBe(400)

      // unknown
      const unknown = await call('POST', '/registration/verify', {
        auth: bearer(7), body: { ...body, challengeId: crypto.randomUUID() }
      })
      expect(unknown.status).toBe(400)

      // wrong purpose (authentication challenge used for registration)
      const authOpts = await call('POST', '/authentication/options')
      const wrongPurpose = await call('POST', '/registration/verify', {
        auth: bearer(7),
        body: { challengeId: authOpts.json.challengeId, response: createAuthenticator().register(authOpts.json.options), deviceLabel: 'B' }
      })
      expect(wrongPurpose.status).toBe(400)

      // expired
      const opts2 = await call('POST', '/registration/options', { auth: bearer(7) })
      vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 5 * 60 * 1000 + 1000 })
      const expired = await call('POST', '/registration/verify', {
        auth: bearer(7),
        body: { challengeId: opts2.json.challengeId, response: createAuthenticator().register(opts2.json.options), deviceLabel: 'C' }
      })
      expect(expired.status).toBe(400)
      expect(db.creds).toHaveLength(1)
    })

    it('rejects registration responses with a wrong origin, wrong RP ID or missing user verification', async () => {
      for (const extra of [{ origin: 'https://evil.example' }, { rpId: 'evil.example' }, { flags: 0x41 }]) {
        const opts = await call('POST', '/registration/options', { auth: bearer(7) })
        const res = await call('POST', '/registration/verify', {
          auth: bearer(7),
          body: { challengeId: opts.json.challengeId, response: createAuthenticator().register(opts.json.options, extra), deviceLabel: 'X' }
        })
        expect(res.status, JSON.stringify(extra)).toBe(400)
      }
      expect(db.creds).toHaveLength(0)
    })

    it('does not trust origin or RP ID sent in the request body', async () => {
      const opts = await call('POST', '/registration/options', { auth: bearer(7) })
      const res = await call('POST', '/registration/verify', {
        auth: bearer(7),
        body: {
          challengeId: opts.json.challengeId,
          response: createAuthenticator().register(opts.json.options, { origin: 'https://evil.example', rpId: 'evil.example' }),
          expectedOrigin: 'https://evil.example',
          expectedRPID: 'evil.example',
          origin: 'https://evil.example',
          rpID: 'evil.example'
        }
      })
      expect(res.status).toBe(400)
    })

    it('answers 400 with the registration failure message when the same credential id is registered twice', async () => {
      const device = createAuthenticator()
      expect((await register(7, device)).verify.status).toBe(201)
      const again = await register(8, device)
      expect(again.verify.status).toBe(400)
      expect(again.verify.json).toEqual({
        error: 'No pudimos completar el registro. Volvé a intentarlo.',
        message: 'No pudimos completar el registro. Volvé a intentarlo.'
      })
      expect(db.creds).toHaveLength(1)
      expect(db.creds[0].idUser).toBe(7)
    })
  })

  // ---- RF-4 ----------------------------------------------------------------
  describe('authentication', () => {
    async function activated (idUser = 7) {
      const device = createAuthenticator()
      const { verify } = await register(idUser, device)
      expect(verify.status).toBe(201)
      return device
    }

    it('issues the same claims, expiry and shape as the password sign-in', async () => {
      const device = await activated()
      const { opts, result } = await signIn(device)
      expect(opts.json.options.userVerification).toBe('required')
      expect(opts.json.options.rpId).toBe(RP_ID)
      expect(result.status).toBe(200)
      expect(Object.keys(result.json).sort()).toEqual(['decodedToken', 'token'])

      const password = bcrypt.hashSync('Abcdef1!', 4)
      vi.spyOn(User, 'findAll').mockResolvedValue([{ ...db.users[7], password }])
      const viaPassword = await singIn('fran', 'Abcdef1!')
      expect(Object.keys(viaPassword).sort()).toEqual(['decodedToken', 'token'])
      expect(Object.keys(result.json.decodedToken).sort()).toEqual(Object.keys(viaPassword.decodedToken).sort())
      const { iat: i1, exp: e1, ...claims1 } = result.json.decodedToken
      const { iat: i2, exp: e2, ...claims2 } = viaPassword.decodedToken
      expect(claims1).toEqual(claims2)
      expect(e1 - i1).toBe(e2 - i2)
      expect(e1 - i1).toBe(7 * 24 * 3600)
    })

    it('updates counter and lastUsedAt on success', async () => {
      const device = await activated()
      const { result } = await signIn(device, { counter: 3 })
      expect(result.status).toBe(200)
      expect(db.creds[0].counter).toBe(3)
      expect(db.creds[0].lastUsedAt).toBeInstanceOf(Date)
    })

    it('consumes the challenge: second verification with the same challenge answers 401', async () => {
      const device = await activated()
      const opts = await call('POST', '/authentication/options')
      const body = { challengeId: opts.json.challengeId, response: device.assert(opts.json.options, { counter: 1 }) }
      expect((await call('POST', '/authentication/verify', { body })).status).toBe(200)
      const second = await call('POST', '/authentication/verify', { body })
      expect(second.status).toBe(401)
      expect(second.json.message).toBe(VERIFY_MESSAGE)
    })

    it('fails identically (401, same body) for every verification failure cause', async () => {
      const device = await activated()
      const other = createAuthenticator()
      const bodies = []

      // expired
      const expiredOpts = await call('POST', '/authentication/options')
      const expiredBody = { challengeId: expiredOpts.json.challengeId, response: device.assert(expiredOpts.json.options, { counter: 1 }) }
      vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 5 * 60 * 1000 + 1000 })
      bodies.push(await call('POST', '/authentication/verify', { body: expiredBody }))
      vi.useRealTimers()

      // registration challenge used for authentication
      const regOpts = await call('POST', '/registration/options', { auth: bearer(7) }).catch(() => null)
      if (regOpts && regOpts.status === 200) {
        bodies.push(await call('POST', '/authentication/verify', {
          body: { challengeId: regOpts.json.challengeId, response: device.assert(regOpts.json.options, { counter: 1 }) }
        }))
      }

      // unknown challenge
      bodies.push((await signIn(device, { counter: 1 }, (b) => ({ ...b, challengeId: crypto.randomUUID() }))).result)
      // invalid signature (other key, same credential id)
      bodies.push((await signIn(other, { counter: 1, id: device.id })).result)
      // unknown credential
      bodies.push((await signIn(other, { counter: 1 })).result)
      // wrong origin / rp / missing UV
      bodies.push((await signIn(device, { counter: 1, origin: 'https://evil.example' })).result)
      bodies.push((await signIn(device, { counter: 1, rpId: 'evil.example' })).result)
      bodies.push((await signIn(device, { counter: 1, flags: 0x01 })).result)
      // revoked
      db.creds[0].revokedAt = new Date()
      bodies.push((await signIn(device, { counter: 1 })).result)

      for (const res of bodies) {
        expect(res.status).toBe(401)
        expect(res.json.message).toBe(VERIFY_MESSAGE)
      }
      const distinct = new Set(bodies.map((r) => r.text))
      expect(distinct.size).toBe(1)
      expect(db.creds[0].lastUsedAt).toBeNull()
    })

    it('rejects a replay of the same assertion bound to a new challenge', async () => {
      const device = await activated()
      const first = await call('POST', '/authentication/options')
      const assertion = device.assert(first.json.options, { counter: 1 })
      expect((await call('POST', '/authentication/verify', { body: { challengeId: first.json.challengeId, response: assertion } })).status).toBe(200)
      const second = await call('POST', '/authentication/options')
      const replay = await call('POST', '/authentication/verify', { body: { challengeId: second.json.challengeId, response: assertion } })
      expect(replay.status).toBe(401)
    })

    it('counter rule: received > 0 and <= stored is rejected and not stored', async () => {
      const device = await activated()
      db.creds[0].counter = 5
      for (const counter of [5, 4, 1]) {
        const { result } = await signIn(device, { counter })
        expect(result.status, `counter ${counter}`).toBe(401)
        expect(result.json.message).toBe(VERIFY_MESSAGE)
        expect(db.creds[0].counter).toBe(5)
        expect(db.creds[0].lastUsedAt).toBeNull()
      }
      const { result } = await signIn(device, { counter: 6 })
      expect(result.status).toBe(200)
      expect(db.creds[0].counter).toBe(6)
    })

    it('counter rule: authenticators that always report 0 keep working', async () => {
      const device = await activated()
      expect((await signIn(device, { counter: 0 })).result.status).toBe(200)
      expect((await signIn(device, { counter: 0 })).result.status).toBe(200)
      expect(db.creds[0].counter).toBe(0)
    })

    it('answers 403 "Usuario deshabilitado" for a disabled user with a valid assertion', async () => {
      const device = await activated()
      db.users[7].status = false
      const { result } = await signIn(device, { counter: 2 })
      expect(result.status).toBe(403)
      expect(result.json.message || result.json.error).toBe('Usuario deshabilitado')
      expect(db.creds[0].counter).toBe(0)
    })

    it('two devices of the same user sign in independently', async () => {
      const a = await activated()
      const b = await activated()
      expect((await signIn(a, { counter: 1 })).result.status).toBe(200)
      expect((await signIn(b, { counter: 1 })).result.status).toBe(200)
      expect(db.creds.map((r) => r.counter)).toEqual([1, 1])
    })

    it('malformed bodies answer 401 (never 500) and do not leak details', async () => {
      const device = await activated()
      const bodies = [
        {}, { challengeId: 123 }, { challengeId: [] }, { challengeId: {} },
        { challengeId: null, response: null }, { response: { id: { $ne: 1 } } }
      ]
      for (const body of bodies) {
        const res = await call('POST', '/authentication/verify', { body })
        expect(res.status, JSON.stringify(body)).toBe(401)
        expect(res.json.message).toBe(VERIFY_MESSAGE)
      }
      webauthnRouter.authenticationRateLimit.reset()
      const opts = await call('POST', '/authentication/options')
      for (const response of [null, 'x', { id: { a: 1 } }, { id: device.id }, { id: device.id, response: {} }]) {
        const res = await call('POST', '/authentication/verify', { body: { challengeId: opts.json.challengeId, response } })
        expect(res.status, JSON.stringify(response)).toBe(401)
      }
    })

    it('does not log public keys or challenges', async () => {
      const written = []
      const spies = ['log', 'info', 'warn', 'error', 'debug'].map((m) => vi.spyOn(console, m).mockImplementation((...a) => written.push(a.map(String).join(' '))))
      const stdout = vi.spyOn(process.stdout, 'write').mockImplementation((c) => { written.push(String(c)); return true })
      const device = createAuthenticator()
      const { opts, verify } = await register(7, device)
      const challenge = opts.json.options.challenge
      await signIn(device, { counter: 1 })
      await call('GET', '/credentials', { auth: bearer(7) })
      stdout.mockRestore()
      spies.forEach((s) => s.mockRestore())
      const joined = written.join('\n')
      expect(verify.status).toBe(201)
      expect(joined).not.toContain(challenge)
      expect(joined).not.toContain(db.creds[0].publicKey)
    })
  })

  // ---- RF-5 ----------------------------------------------------------------
  describe('credential management and tenancy', () => {
    it('revokes immediately and a later sign-in fails per RF-4; 404 for foreign or unknown ids', async () => {
      const mine = createAuthenticator()
      const theirs = createAuthenticator()
      const { verify } = await register(7, mine)
      const foreign = await register(8, theirs)

      const attempt = await call('DELETE', `/credentials/${foreign.verify.json.id}`, { auth: bearer(7) })
      expect(attempt.status).toBe(404)
      expect(db.creds.find((r) => r.id === foreign.verify.json.id).revokedAt).toBeNull()
      expect((await call('DELETE', '/credentials/99999', { auth: bearer(7) })).status).toBe(404)
      expect((await call('DELETE', '/credentials/abc', { auth: bearer(7) })).status).toBe(404)

      expect((await call('GET', '/credentials', { auth: bearer(7) })).json.map((c) => c.id)).toEqual([verify.json.id])
      expect((await call('GET', '/credentials', { auth: bearer(8) })).json.map((c) => c.id)).toEqual([foreign.verify.json.id])

      const removed = await call('DELETE', `/credentials/${verify.json.id}`, { auth: bearer(7) })
      expect(removed.status).toBe(200)
      expect(removed.json).toEqual({ message: 'Dispositivo quitado' })
      expect((await call('GET', '/credentials', { auth: bearer(7) })).json).toEqual([])
      const { result } = await signIn(mine, { counter: 1 })
      expect(result.status).toBe(401)
      expect(result.json.message).toBe(VERIFY_MESSAGE)
      // second revoke of the same id is 404
      expect((await call('DELETE', `/credentials/${verify.json.id}`, { auth: bearer(7) })).status).toBe(404)
    })

    it('password change does not touch credentials (credentials are not tied to the password)', async () => {
      const device = createAuthenticator()
      await register(7, device)
      db.users[7].password = 'changed'
      expect((await signIn(device, { counter: 1 })).result.status).toBe(200)
    })
  })

  // ---- RNF-1 rate limit ----------------------------------------------------
  describe('rate limit on public sign-in endpoints', () => {
    it('allows 10 per IP per 60 s, then 429 with exact message and Retry-After; other IPs unaffected', async () => {
      const ip = { 'x-forwarded-for': '203.0.113.9' }
      for (let i = 0; i < 10; i++) {
        const res = await call('POST', '/authentication/options', { headers: ip })
        expect(res.status, `request ${i + 1}`).toBe(200)
      }
      const blocked = await call('POST', '/authentication/options', { headers: ip })
      expect(blocked.status).toBe(429)
      expect(blocked.json.message).toBe(RATE_MESSAGE)
      const retryAfter = Number(blocked.headers.get('retry-after'))
      expect(retryAfter).toBeGreaterThanOrEqual(1)
      expect(retryAfter).toBeLessThanOrEqual(60)
      const blockedVerify = await call('POST', '/authentication/verify', { headers: ip, body: {} })
      expect(blockedVerify.status).toBe(429)
      expect((await call('POST', '/authentication/options', { headers: { 'x-forwarded-for': '203.0.113.10' } })).status).toBe(200)
    })

    it('does not rate-limit by body and window resets after 60 s', async () => {
      const ip = { 'x-forwarded-for': '203.0.113.11' }
      vi.useFakeTimers({ toFake: ['Date'], now: Date.now() })
      for (let i = 0; i < 10; i++) await call('POST', '/authentication/options', { headers: ip })
      expect((await call('POST', '/authentication/options', { headers: ip })).status).toBe(429)
      vi.setSystemTime(Date.now() + 61 * 1000)
      expect((await call('POST', '/authentication/options', { headers: ip })).status).toBe(200)
    })
  })
})
