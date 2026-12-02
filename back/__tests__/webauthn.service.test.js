const { Op } = require('sequelize')
const { isoBase64URL, isoUint8Array } = require('@simplewebauthn/server/helpers')
const {
  User,
  Permission,
  WebAuthnCredential,
  WebAuthnChallenge
} = require('../models')
const {
  getConfig,
  createRegistrationOptions,
  verifyRegistration,
  createAuthenticationOptions,
  verifyAuthentication,
  listCredentials,
  revokeCredential,
  lib: simpleWebAuthn
} = require('../services/webauthn')

const CHALLENGE_ID = '11111111-1111-1111-1111-111111111111'
const VERIFY_MESSAGE = 'No pudimos verificar tu huella. Ingresá con tu contraseña.'
const LIMIT_MESSAGE = 'Ya tenés 5 dispositivos con huella. Quitá uno desde Cuenta para agregar otro.'
const UNAVAILABLE_MESSAGE = 'El ingreso con huella no está disponible en este momento.'
const REGISTRATION_FAILURE = 'No pudimos completar el registro. Volvé a intentarlo.'
const PUBLIC_KEY = new Uint8Array([1, 2, 3, 4])

function credentialRow (overrides = {}) {
  return {
    id: 4,
    idUser: 7,
    credentialId: 'cred-id',
    publicKey: isoBase64URL.fromBuffer(PUBLIC_KEY),
    counter: 1,
    transports: JSON.stringify(['internal']),
    deviceLabel: 'Android',
    revokedAt: null,
    update: vi.fn().mockResolvedValue(undefined),
    ...overrides
  }
}

describe('webauthn service', () => {
  const originalEnv = {
    WEBAUTHN_RP_ID: process.env.WEBAUTHN_RP_ID,
    WEBAUTHN_ORIGINS: process.env.WEBAUTHN_ORIGINS,
    WEBAUTHN_RP_NAME: process.env.WEBAUTHN_RP_NAME,
    SESSION_SECRET: process.env.SESSION_SECRET,
    EXPIRES_IN_TOKEN: process.env.EXPIRES_IN_TOKEN
  }

  beforeAll(() => {
    process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'webauthn-test-secret'
    process.env.EXPIRES_IN_TOKEN = '7d'
  })

  afterAll(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })

  beforeEach(() => {
    process.env.WEBAUTHN_RP_ID = 'localhost'
    process.env.WEBAUTHN_ORIGINS = 'http://localhost:5173 https://finanzas.ejemplo.com'
    process.env.WEBAUTHN_RP_NAME = 'Finance Tracking'

    vi.spyOn(User, 'findByPk').mockResolvedValue({
      id: 7,
      username: 'fran',
      status: true,
      Rol: { id: 2, rolName: 'user' }
    })
    vi.spyOn(Permission, 'findAll').mockResolvedValue([{ name: 'viewMovements' }])
    vi.spyOn(WebAuthnCredential, 'count').mockResolvedValue(0)
    vi.spyOn(WebAuthnCredential, 'findAll').mockResolvedValue([])
    vi.spyOn(WebAuthnCredential, 'findOne').mockResolvedValue(null)
    vi.spyOn(WebAuthnCredential, 'create').mockImplementation(async (data) => ({
      id: 11,
      createdAt: new Date('2026-03-01T00:00:00.000Z'),
      ...data
    }))
    vi.spyOn(WebAuthnChallenge, 'destroy').mockResolvedValue(0)
    vi.spyOn(WebAuthnChallenge, 'create').mockImplementation(async (data) => ({
      id: CHALLENGE_ID,
      ...data
    }))
    vi.spyOn(WebAuthnChallenge, 'update').mockResolvedValue([1])
    vi.spyOn(WebAuthnChallenge, 'findByPk').mockResolvedValue({
      id: CHALLENGE_ID,
      challenge: 'challenge-value',
      purpose: 'registration',
      idUser: 7
    })
    vi.spyOn(simpleWebAuthn, 'generateRegistrationOptions').mockResolvedValue({
      challenge: 'challenge-value',
      rp: { id: 'localhost', name: 'Finance Tracking' }
    })
    vi.spyOn(simpleWebAuthn, 'generateAuthenticationOptions').mockResolvedValue({
      challenge: 'challenge-value',
      rpId: 'localhost',
      allowCredentials: []
    })
    vi.spyOn(simpleWebAuthn, 'verifyRegistrationResponse').mockResolvedValue({
      verified: true,
      registrationInfo: {
        credential: {
          id: 'cred-id',
          publicKey: PUBLIC_KEY,
          counter: 0,
          transports: ['internal']
        }
      }
    })
    vi.spyOn(simpleWebAuthn, 'verifyAuthenticationResponse').mockResolvedValue({
      verified: true,
      authenticationInfo: { newCounter: 2, credentialID: 'cred-id' }
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('apaga la feature si faltan RP ID u orígenes y no llama a la librería', async () => {
    delete process.env.WEBAUTHN_RP_ID
    delete process.env.WEBAUTHN_ORIGINS
    expect(getConfig()).toEqual(expect.objectContaining({ enabled: false }))

    await expect(createAuthenticationOptions()).rejects.toMatchObject({
      statusCode: 503,
      code: 'BIOMETRIC_UNAVAILABLE',
      message: UNAVAILABLE_MESSAGE
    })
    expect(simpleWebAuthn.generateAuthenticationOptions).not.toHaveBeenCalled()
  })

  it('genera opciones de registro de plataforma, descubribles, con desafío de 5 minutos', async () => {
    WebAuthnCredential.findAll.mockResolvedValue([
      { credentialId: 'existing-cred', transports: JSON.stringify(['internal']) }
    ])

    const result = await createRegistrationOptions(7)

    expect(result).toEqual({
      challengeId: CHALLENGE_ID,
      options: expect.objectContaining({ challenge: 'challenge-value' })
    })
    const optionsCall = simpleWebAuthn.generateRegistrationOptions.mock.calls[0][0]
    expect(optionsCall.rpID).toBe('localhost')
    expect(optionsCall.rpName).toBe('Finance Tracking')
    expect(optionsCall.userName).toBe('fran')
    expect(isoUint8Array.toUTF8String(optionsCall.userID)).toBe('7')
    expect(optionsCall.attestationType).toBe('none')
    expect(optionsCall.authenticatorSelection).toEqual({
      authenticatorAttachment: 'platform',
      residentKey: 'required',
      userVerification: 'required'
    })
    expect(optionsCall.excludeCredentials).toEqual([
      { id: 'existing-cred', transports: ['internal'] }
    ])

    const saved = WebAuthnChallenge.create.mock.calls[0][0]
    expect(saved.challenge).toBe('challenge-value')
    expect(saved.purpose).toBe('registration')
    expect(saved.idUser).toBe(7)
    expect(saved.expiresAt.getTime()).toBeGreaterThan(Date.now() + (4 * 60 * 1000))
    expect(saved.expiresAt.getTime()).toBeLessThan(Date.now() + (6 * 60 * 1000))
    expect(WebAuthnChallenge.destroy).toHaveBeenCalledWith({
      where: { expiresAt: { [Op.lt]: expect.any(Date) } }
    })
  })

  it('rechaza una sexta credencial con 409', async () => {
    WebAuthnCredential.count.mockResolvedValue(5)
    await expect(createRegistrationOptions(7)).rejects.toMatchObject({
      statusCode: 409,
      message: LIMIT_MESSAGE
    })
    expect(simpleWebAuthn.generateRegistrationOptions).not.toHaveBeenCalled()
  })

  it('guarda solo la credencial pública al verificar el registro', async () => {
    const createdAt = new Date('2026-03-01T00:00:00.000Z')
    WebAuthnCredential.create.mockResolvedValue({
      id: 11,
      deviceLabel: 'Android',
      createdAt
    })

    const result = await verifyRegistration(7, {
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id', rawId: 'secret-attestation' },
      deviceLabel: `Android ${'x'.repeat(80)}`
    })

    expect(result).toEqual({ id: 11, deviceLabel: 'Android', createdAt })
    const stored = WebAuthnCredential.create.mock.calls[0][0]
    expect(stored).toEqual({
      idUser: 7,
      credentialId: 'cred-id',
      publicKey: isoBase64URL.fromBuffer(PUBLIC_KEY),
      counter: 0,
      transports: JSON.stringify(['internal']),
      deviceLabel: (`Android ${'x'.repeat(80)}`).slice(0, 64)
    })
    expect(JSON.stringify(stored)).not.toContain('secret-attestation')
    expect(simpleWebAuthn.verifyRegistrationResponse).toHaveBeenCalledWith(expect.objectContaining({
      expectedChallenge: 'challenge-value',
      expectedOrigin: ['http://localhost:5173', 'https://finanzas.ejemplo.com'],
      expectedRPID: 'localhost',
      requireUserVerification: true
    }))
  })

  it('rechaza el registro con 400 si el desafío no sirve y no filtra la causa', async () => {
    WebAuthnChallenge.update.mockResolvedValue([0])
    await expect(verifyRegistration(7, {
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' },
      deviceLabel: 'Android'
    })).rejects.toMatchObject({ statusCode: 400 })

    expect(WebAuthnChallenge.update).toHaveBeenCalledWith(
      { usedAt: expect.any(Date) },
      {
        where: {
          id: CHALLENGE_ID,
          purpose: 'registration',
          idUser: 7,
          usedAt: null,
          expiresAt: { [Op.gt]: expect.any(Date) }
        }
      }
    )
    expect(simpleWebAuthn.verifyRegistrationResponse).not.toHaveBeenCalled()
    expect(WebAuthnCredential.create).not.toHaveBeenCalled()
  })

  it('rechaza con 400 un credentialId que ya existe, sin crearlo ni decir de quién es', async () => {
    WebAuthnCredential.findOne.mockResolvedValue({ id: 3, credentialId: 'cred-id', idUser: 8 })

    await expect(verifyRegistration(7, {
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' },
      deviceLabel: 'Android'
    })).rejects.toMatchObject({
      statusCode: 400,
      message: REGISTRATION_FAILURE
    })

    expect(WebAuthnCredential.findOne).toHaveBeenCalledWith({
      where: { credentialId: 'cred-id' }
    })
    expect(WebAuthnCredential.create).not.toHaveBeenCalled()
  })

  it('responde 400 si la base rechaza el credentialId por unicidad', async () => {
    const unique = new Error('Validation error')
    unique.name = 'SequelizeUniqueConstraintError'
    WebAuthnCredential.create.mockRejectedValue(unique)

    await expect(verifyRegistration(7, {
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' },
      deviceLabel: 'Android'
    })).rejects.toMatchObject({
      statusCode: 400,
      message: REGISTRATION_FAILURE
    })
  })

  it('emite la misma sesión que el ingreso con contraseña y actualiza el uso', async () => {
    const row = credentialRow()
    WebAuthnCredential.findOne.mockResolvedValue(row)
    WebAuthnChallenge.findByPk.mockResolvedValue({
      id: CHALLENGE_ID,
      challenge: 'challenge-value',
      purpose: 'authentication',
      idUser: null
    })

    const session = await verifyAuthentication({
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' }
    })

    expect(session.token.split('.')).toHaveLength(3)
    expect(session.decodedToken).toEqual(expect.objectContaining({
      idUser: 7,
      username: 'fran',
      rol: 'user',
      permissions: ['viewMovements']
    }))
    expect(row.update).toHaveBeenCalledWith({
      counter: 2,
      lastUsedAt: expect.any(Date)
    })
    expect(simpleWebAuthn.verifyAuthenticationResponse).toHaveBeenCalledWith(expect.objectContaining({
      expectedChallenge: 'challenge-value',
      expectedOrigin: ['http://localhost:5173', 'https://finanzas.ejemplo.com'],
      expectedRPID: 'localhost',
      requireUserVerification: true,
      credential: {
        id: 'cred-id',
        publicKey: expect.any(Uint8Array),
        counter: 1,
        transports: ['internal']
      }
    }))
  })

  it('responde 401 genérico si la verificación de la aserción falla y no actualiza el contador', async () => {
    const row = credentialRow()
    WebAuthnCredential.findOne.mockResolvedValue(row)
    simpleWebAuthn.verifyAuthenticationResponse.mockRejectedValue(new Error('Unexpected origin'))

    await expect(verifyAuthentication({
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' }
    })).rejects.toMatchObject({ statusCode: 401, message: VERIFY_MESSAGE })
    expect(row.update).not.toHaveBeenCalled()
  })

  it('rechaza el contador reutilizado cuando es mayor que cero y no lo guarda', async () => {
    const row = credentialRow({ counter: 5 })
    WebAuthnCredential.findOne.mockResolvedValue(row)
    simpleWebAuthn.verifyAuthenticationResponse.mockResolvedValue({
      verified: true,
      authenticationInfo: { newCounter: 5, credentialID: 'cred-id' }
    })

    await expect(verifyAuthentication({
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' }
    })).rejects.toMatchObject({ statusCode: 401, message: VERIFY_MESSAGE })
    expect(row.update).not.toHaveBeenCalled()
  })

  it('acepta contador cero aunque el guardado sea mayor', async () => {
    const row = credentialRow({ counter: 5 })
    WebAuthnCredential.findOne.mockResolvedValue(row)
    simpleWebAuthn.verifyAuthenticationResponse.mockResolvedValue({
      verified: true,
      authenticationInfo: { newCounter: 0, credentialID: 'cred-id' }
    })

    await verifyAuthentication({ challengeId: CHALLENGE_ID, response: { id: 'cred-id' } })
    expect(row.update).toHaveBeenCalledWith({
      counter: 0,
      lastUsedAt: expect.any(Date)
    })
  })

  it('responde 403 Usuario deshabilitado y no actualiza la credencial', async () => {
    const row = credentialRow()
    WebAuthnCredential.findOne.mockResolvedValue(row)
    User.findByPk.mockResolvedValue({
      id: 7,
      username: 'fran',
      status: false,
      Rol: { id: 2, rolName: 'user' }
    })

    await expect(verifyAuthentication({
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' }
    })).rejects.toMatchObject({
      statusCode: 403,
      message: 'Usuario deshabilitado'
    })
    expect(row.update).not.toHaveBeenCalled()
  })

  it('trata una credencial revocada o desconocida como 401 genérico', async () => {
    WebAuthnCredential.findOne.mockResolvedValue(null)
    await expect(verifyAuthentication({
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' }
    })).rejects.toMatchObject({ statusCode: 401, message: VERIFY_MESSAGE })
    expect(WebAuthnCredential.findOne).toHaveBeenCalledWith({
      where: { credentialId: 'cred-id', revokedAt: null }
    })
    expect(simpleWebAuthn.verifyAuthenticationResponse).not.toHaveBeenCalled()
  })

  it('responde 401 si el mismo desafío de ingreso se usa dos veces', async () => {
    const row = credentialRow()
    WebAuthnCredential.findOne.mockResolvedValue(row)
    WebAuthnChallenge.update
      .mockResolvedValueOnce([1])
      .mockResolvedValueOnce([0])

    await verifyAuthentication({ challengeId: CHALLENGE_ID, response: { id: 'cred-id' } })
    await expect(verifyAuthentication({
      challengeId: CHALLENGE_ID,
      response: { id: 'cred-id' }
    })).rejects.toMatchObject({ statusCode: 401, message: VERIFY_MESSAGE })
  })

  it('lista solo credenciales propias y sin la clave pública', async () => {
    const createdAt = new Date('2026-03-01T00:00:00.000Z')
    WebAuthnCredential.findAll.mockResolvedValue([
      { id: 4, deviceLabel: 'Android', createdAt, lastUsedAt: null, publicKey: 'secret-key' }
    ])

    const list = await listCredentials(7)
    expect(list).toEqual([{ id: 4, deviceLabel: 'Android', createdAt, lastUsedAt: null }])
    expect(JSON.stringify(list)).not.toContain('secret-key')
    expect(WebAuthnCredential.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { idUser: 7, revokedAt: null },
      attributes: ['id', 'deviceLabel', 'createdAt', 'lastUsedAt']
    }))
  })

  it('revoca solo una credencial propia y responde 404 si es ajena o no existe', async () => {
    WebAuthnCredential.findOne.mockResolvedValueOnce(null)
    await expect(revokeCredential(7, 99)).rejects.toMatchObject({ statusCode: 404 })
    expect(WebAuthnCredential.findOne).toHaveBeenCalledWith({
      where: { id: 99, idUser: 7, revokedAt: null }
    })

    const row = credentialRow({ id: 4 })
    WebAuthnCredential.findOne.mockResolvedValueOnce(row)
    await expect(revokeCredential(7, 4)).resolves.toEqual({ message: 'Dispositivo quitado' })
    expect(row.update).toHaveBeenCalledWith({ revokedAt: expect.any(Date) })
  })

  it('no escribe la clave pública ni el desafío en los logs', async () => {
    const writers = ['log', 'info', 'warn', 'error', 'debug'].map((method) => {
      return vi.spyOn(console, method).mockImplementation(() => {})
    })
    const row = credentialRow()
    WebAuthnCredential.findOne.mockResolvedValue(row)

    await verifyAuthentication({ challengeId: CHALLENGE_ID, response: { id: 'cred-id' } })

    const output = writers.flatMap((writer) => writer.mock.calls.flat()).join(' ')
    expect(output).not.toContain('challenge-value')
    expect(output).not.toContain(isoBase64URL.fromBuffer(PUBLIC_KEY))
    writers.forEach((writer) => writer.mockRestore())
  })
})
