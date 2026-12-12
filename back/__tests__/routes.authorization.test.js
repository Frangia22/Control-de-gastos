const rolsRouter = require('../v1/routes/rols')
const usersRouter = require('../v1/routes/users')
const movementsRouter = require('../v1/routes/movements')
const budgetsRouter = require('../v1/routes/budgets')
const categoriesRouter = require('../v1/routes/categories')
const wayToPayRouter = require('../v1/routes/wayToPay')

function handlerNames (router, method, path) {
  const layer = router.stack.find((entry) => (
    entry.route && entry.route.path === path && entry.route.methods[method]
  ))
  if (!layer) return []
  return layer.route.stack.map((entry) => entry.name)
}

function routePaths (router, method) {
  return router.stack
    .filter((entry) => entry.route && entry.route.methods[method])
    .map((entry) => entry.route.path)
}

describe('autorización de rutas', () => {
  it('exige sesión y permiso en cada ruta de roles', () => {
    const guarded = [
      ['get', '/'],
      ['get', '/permissions'],
      ['get', '/and-permissions'],
      ['get', '/:id'],
      ['post', '/'],
      ['post', '/assign-permission'],
      ['put', '/:id'],
      ['delete', '/:id'],
      ['delete', '/:idRol/permissions/:idPermission']
    ]
    guarded.forEach(([method, path]) => {
      const names = handlerNames(rolsRouter, method, path)
      expect(names, `${method} ${path}`).toContain('checkToken')
      expect(names, `${method} ${path}`).toContain('hasPermission')
    })
    expect(routePaths(rolsRouter, 'delete')).not.toContain('/delete-permission/:idRol&:idPermission')
  })

  it('exige sesión en usuarios y no publica el alta ni el borrado', () => {
    expect(handlerNames(usersRouter, 'get', '/:id')).toEqual(expect.arrayContaining(['checkToken', 'allowSelfOrPermission']))
    expect(handlerNames(usersRouter, 'post', '/')).toEqual(expect.arrayContaining(['checkToken', 'hasPermission']))
    expect(handlerNames(usersRouter, 'put', '/:id')).toEqual(expect.arrayContaining(['checkToken', 'allowSelfOrPermission', 'stripPrivilegedUserFields']))
    expect(handlerNames(usersRouter, 'put', '/status/:id')).toEqual(expect.arrayContaining(['checkToken', 'hasPermission']))
    expect(handlerNames(usersRouter, 'delete', '/:id')).toEqual(expect.arrayContaining(['checkToken', 'hasPermission']))
    expect(routePaths(usersRouter, 'get')).not.toContain('/rols')
  })

  it('exige sesión para crear un movimiento', () => {
    expect(handlerNames(movementsRouter, 'post', '/')).toContain('checkToken')
  })

  it('exige sesión en presupuestos, categorías y medios de pago', () => {
    expect(handlerNames(budgetsRouter, 'put', '/:id')).toContain('checkToken')
    expect(handlerNames(budgetsRouter, 'delete', '/:id')).toContain('checkToken')
    expect(handlerNames(budgetsRouter, 'post', '/')).toContain('checkToken')
    expect(handlerNames(categoriesRouter, 'get', '/')).toContain('checkToken')
    expect(handlerNames(wayToPayRouter, 'get', '/')).toContain('checkToken')
  })
})

describe('autorización de notificaciones', () => {
  const notificationsRouter = require('../v1/routes/notifications')

  it('lee con sesión y envía solo con sesión y límite de pedidos', () => {
    expect(handlerNames(notificationsRouter, 'get', '/')).toContain('checkToken')
    const dispatch = handlerNames(notificationsRouter, 'post', '/dispatch')
    expect(dispatch).toContain('checkToken')
    expect(dispatch).toContain('ipRateLimit')
  })
})
