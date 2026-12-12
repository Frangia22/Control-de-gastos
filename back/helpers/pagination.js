/**
 * Determines the limit and offset for paging.
 * @param { Number } [page = 0] - page index, start at 0
 * @param { Number } [size = 5]  - size of pages
 * @returns { Object } - {limit, offset}
 */
const DEFAULT_PAGE_SIZE = 5
const MAX_PAGE_SIZE = 100

const getPagination = async (page, size) => {
  const parsedSize = Number(size)
  const parsedPage = Number(page)
  const limit = Number.isInteger(parsedSize) && parsedSize >= 1
    ? Math.min(parsedSize, MAX_PAGE_SIZE)
    : DEFAULT_PAGE_SIZE
  const safePage = Number.isInteger(parsedPage) && parsedPage >= 0 ? parsedPage : 0

  return { limit, offset: safePage * limit }
}

/**
 * Paginate search data
 * @param { Object } data - Data object
 * @param { Number } [page = 0] - page index, start at 0 -
 * @param { Number } limit - limit of rows per pages
 * @returns { Object } - {products, totalItems, totalPages, currentPage}
 */
const PaginateData = async (data, page, limit) => {
  const { count: totalItems, rows: dataRow } = data
  const currentPage = page ? +page : 0
  const totalPages = Math.ceil(totalItems / limit)

  return { dataRow, totalItems, totalPages, currentPage }
}

module.exports = { getPagination, PaginateData }
