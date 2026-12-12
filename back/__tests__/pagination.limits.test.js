const { getPagination } = require('../helpers/pagination')

describe('paginación', () => {
  it('acepta page y size dentro de rango', async () => {
    await expect(getPagination(2, 10)).resolves.toEqual({ limit: 10, offset: 20 })
  })

  it('no devuelve todo el listado si size es enorme y cae a los defaults si el valor no sirve', async () => {
    await expect(getPagination(0, 100000)).resolves.toEqual({ limit: 100, offset: 0 })
    await expect(getPagination(-1, 0)).resolves.toEqual({ limit: 5, offset: 0 })
    await expect(getPagination('no', 'tam')).resolves.toEqual({ limit: 5, offset: 0 })
  })
})