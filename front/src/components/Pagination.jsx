export function Pagination ({ totalItems, totalPages, currentPage, onPageChange }) {
  // const handlePageChange = (newPage) => {
  //   if (newPage > 0 && newPage <= totalPages) { // Ensure valid page range
  //     onPageChange(newPage)
  //   }
  // }
  const handlePrevPage = () => {
    if (currentPage > 1) {
      const prevPage = currentPage - 1
      onPageChange(prevPage) // Call parent's onPageChange with adjusted page
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      const nextPage = currentPage + 1
      console.log(nextPage)
      onPageChange(nextPage) // Call parent's onPageChange with adjusted page
    }
  }
  const renderPageNumbers = () => {
    const pages = []
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <li className='mb-0' key={i}>
          <a
            href='#'
            className={`block size-8 rounded border border-gray-100 bg-white text-center leading-8 ${
              currentPage === i ? 'text-blue-600' : 'text-gray-900'
            }`}
            // onClick={() => handlePageChange(i)}
          >
            {i}
          </a>
        </li>
      )
    }
    return pages
  }
  return (
    <ol className='flex justify-center gap-1 my-1 text-xs font-medium'>
      <li className='mb-0'>
        <a
          onClick={handlePrevPage}
          disabled={currentPage === 0}
          className='inline-flex size-8 items-center justify-center rounded border border-gray-100 bg-white text-gray-900 rtl:rotate-180'
        >
          <span className='sr-only'>Prev Page</span>
          <svg
            xmlns='http://www.w3.org/2000/svg'
            className='h-3 w-3'
            viewBox='0 0 20 20'
            fill='currentColor'
          >
            <path
              fillRule='evenodd'
              d='M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z'
              clipRule='evenodd'
            />
          </svg>
        </a>
      </li>
      {renderPageNumbers()}
      <li className='mb-0'>
        <a
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
          className='inline-flex size-8 items-center justify-center rounded border border-gray-100 bg-white text-gray-900 rtl:rotate-180'
        >
          <span className='sr-only'>Next Page</span>
          <svg
            xmlns='http://www.w3.org/2000/svg'
            className='h-3 w-3'
            viewBox='0 0 20 20'
            fill='currentColor'
          >
            <path
              fillRule='evenodd'
              d='M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z'
              clipRule='evenodd'
            />
          </svg>
        </a>
      </li>
    </ol>
  )
}
