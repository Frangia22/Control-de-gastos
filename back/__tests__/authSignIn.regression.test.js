const express = require('express')
const bcrypt = require('bcryptjs')
const { User, Permission } = require('../models')
const { signIn } = require('../controllers/auth')
const { singIn } = require('../services/auth')

const PASSWORD = 'Abcdef1!'
const PASSWORD_HASH = bcrypt.hashSync(PASSWORD, 4)

function listen (app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server))
  })
}

function buildUser (overrides = {}) {
  return {
    id: 7,
    firstname: 'Fran',
    lastname: 'Perez',
    username: 'fran',
    email: 'fran@test.com',
    password: PASSWORD_HASH,
    status: true,
    Rol: { id: 2, rolName: 'user' },
    ...overrides
  }
}

describe('password sign-in regression', () => {
  let server
  let port

  beforeAll(async () => {
    process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'regression-test-secret'
    process.env.EXPIRES_IN_TOKEN = process.env.EXPIRES_IN_TOKEN || '7d'
    const app = express()
    app.use(express.json())
    app.post('/v1/auth', signIn)
    server = await listen(app)
    port = server.address().port
  })

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve))
  })

  beforeEach(() => {
    vi.spyOn(User, 'findAll').mockResolvedValue([buildUser()])
    vi.spyOn(Permission, 'findAll').mockResolvedValue([{ name: 'viewMovements' }])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  async function postAuth (body) {
    const response = await fetch(`http://127.0.0.1:${port}/v1/auth`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    })
    const payload = await response.json()
    return { status: response.status, payload }
  }

  it('devuelve { token, decodedToken } con los claims del ingreso con contraseña', async () => {
    const session = await singIn('fran@test.com', PASSWORD)
    expect(session.token).toEqual(expect.any(String))
    expect(session.token.split('.')).toHaveLength(3)
    expect(session.decodedToken).toEqual(expect.objectContaining({
      idUser: 7,
      username: 'fran',
      rol: 'user',
      permissions: ['viewMovements']
    }))

    const http = await postAuth({ email: 'fran@test.com', password: PASSWORD })
    expect(http.status).toBe(200)
    expect(http.payload).toEqual(expect.objectContaining({
      token: expect.any(String),
      decodedToken: expect.objectContaining({
        idUser: 7,
        username: 'fran',
        rol: 'user',
        permissions: ['viewMovements']
      })
    }))
  })

  it('responde 401 genérico cuando no hay usuario', async () => {
    User.findAll.mockResolvedValue([])
    const http = await postAuth({ email: 'nadie@test.com', password: PASSWORD })
    expect(http.status).toBe(401)
    expect(http.payload).toEqual({ error: 'Usuario o contraseña incorrectos' })
  })

  it('responde 403 Usuario deshabilitado', async () => {
    User.findAll.mockResolvedValue([buildUser({ status: false })])
    const http = await postAuth({ email: 'fran@test.com', password: PASSWORD })
    expect(http.status).toBe(403)
    expect(http.payload).toEqual({ error: 'Usuario deshabilitado' })
  })

  it('responde 401 genérico para una cuenta deshabilitada si la contraseña es incorrecta', async () => {
    User.findAll.mockResolvedValue([buildUser({ status: false })])
    const http = await postAuth({ email: 'fran@test.com', password: 'Wrong1!a' })
    expect(http.status).toBe(401)
    expect(http.payload).toEqual({ error: 'Usuario o contraseña incorrectos' })
  })

  it('entra con la fila cuya contraseña coincide cuando varias filas comparten el login', async () => {
    const other = bcrypt.hashSync('Other1!pass', 4)
    User.findAll.mockResolvedValue([
      buildUser({ id: 99, password: other }),
      buildUser({ id: 7 })
    ])
    const session = await singIn('fran@test.com', PASSWORD)
    expect(session.decodedToken.idUser).toBe(7)
  })

  it('compara contra un hash aunque el usuario no exista, para no revelarlo por tiempo', async () => {
    User.findAll.mockResolvedValue([])
    const compare = vi.spyOn(bcrypt, 'compare')
    await expect(singIn('nadie@test.com', PASSWORD)).rejects.toThrow('User or password incorrect')
    expect(compare).toHaveBeenCalledTimes(1)
  })

  it('responde 401 Usuario o contraseña incorrectos', async () => {
    const http = await postAuth({ email: 'fran@test.com', password: 'Wrong1!a' })
    expect(http.status).toBe(401)
    expect(http.payload).toEqual({ error: 'Usuario o contraseña incorrectos' })
  })

  it('responde 500 cuando el usuario no tiene rol', async () => {
    User.findAll.mockResolvedValue([buildUser({ Rol: null })])
    const http = await postAuth({ email: 'fran@test.com', password: PASSWORD })
    expect(http.status).toBe(500)
    expect(http.payload).toEqual({
      error: 'El usuario no tiene un rol asignado. Contactá al administrador.'
    })
  })
})
