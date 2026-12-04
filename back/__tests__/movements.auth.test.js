const router = require('../v1/routes/movements')

function handlerNames (method, path) {
  const layer = router.stack.find((entry) => (
    entry.route && entry.route.path === path && entry.route.methods[method]
  ))
  return layer.route.stack.map((entry) => entry.name)
}

describe('auth de movimientos', () => {
  it('exige sesión para editar y borrar', () => {
    expect(handlerNames('put', '/:id')).toContain('checkToken')
    expect(handlerNames('delete', '/:id')).toContain('checkToken')
  })
})
