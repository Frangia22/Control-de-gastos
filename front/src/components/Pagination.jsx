import { useState } from 'react'

export default function Pagination({ totalItems, totalPages, currentPage, onPageChange }) {
  const [, setPage] = useState(currentPage)
  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= totalPages) {
      const adjustedPage = newPage - 1
      setPage(newPage)
      onPageChange(adjustedPage)
    }
  }
  const handlePrevPage = () => {
    if (currentPage >= 1) {
      setPage(currentPage)
      onPageChange(currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setPage(currentPage)
      onPageChange(currentPage + 1)
    }
  }
  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5; // Máximo de páginas visibles
    const halfVisible = Math.floor(maxVisiblePages / 2);
    let startPage = 1;
    let endPage = totalPages;

    if (totalPages > maxVisiblePages) {
      if (currentPage + 1 <= halfVisible + 1) {
        endPage = maxVisiblePages;
      } else if (currentPage + 1 >= totalPages - halfVisible) {
        startPage = totalPages - maxVisiblePages + 1;
      } else {
        startPage = currentPage + 1 - halfVisible;
        endPage = currentPage + 1 + halfVisible;
      }
    }

    // Flecha izquierda solo si no estamos en la primera página
    if (currentPage + 1 > 1) {
      pages.push(
        <li key="prev" className="mb-0">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 0}
            className="inline-flex size-8 items-center justify-center rounded border border-gray-100 bg-white text-gray-900 hover:bg-gray-50 disabled:opacity-50"
            aria-label="Página anterior"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3 w-3"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </li>
      );
    }

    // Página 1
    if (startPage > 1) {
      pages.push(
        <li key={1} className="mb-0">
          <button
            onClick={() => handlePageChange(1)}
            className={`block size-8 rounded border border-gray-100 bg-white text-center leading-8 ${currentPage + 1 === 1 ? 'bg-blue-100 text-blue-600' : 'text-gray-900 hover:bg-gray-50'
              }`}
          >
            1
          </button>
        </li>
      );

      if (startPage > 2) {
        pages.push(
          <li key="start-ellipsis" className="mb-0 flex items-end px-1">
            <span className="text-gray-500">...</span>
          </li>
        );
      }
    }

    // Páginas intermedias
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <li key={i} className="mb-0">
          <button
            onClick={() => handlePageChange(i)}
            className={`block size-8 rounded border border-gray-100 text-center leading-8 ${currentPage + 1 === i
              ? 'bg-blue-100 text-blue-600 border-blue-200'
              : 'bg-white text-gray-900 hover:bg-gray-50'
              }`}
          >
            {i}
          </button>
        </li>
      );
    }

    // Última página
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(
          <li key="end-ellipsis" className="mb-0 flex items-end px-1">
            <span className="text-gray-500">...</span>
          </li>
        );
      }

      pages.push(
        <li key={totalPages} className="mb-0">
          <button
            onClick={() => handlePageChange(totalPages)}
            className={`block size-8 rounded border border-gray-100 bg-white text-center leading-8 ${currentPage + 1 === totalPages ? 'bg-blue-100 text-blue-600' : 'text-gray-900 hover:bg-gray-50'
              }`}
          >
            {totalPages}
          </button>
        </li>
      );
    }

    // Flecha derecha solo si no estamos en la última página
    if (currentPage + 1 < totalPages) {
      pages.push(
        <li key="next" className="mb-0">
          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages - 1}
            className="inline-flex size-8 items-center justify-center rounded border border-gray-100 bg-white text-gray-900 hover:bg-gray-50 disabled:opacity-50"
            aria-label="Página siguiente"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3 w-3"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </li>
      );
    }

    return pages;
  };

  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Paginación">
      <ol className="flex justify-center w-full gap-1 my-1 text-xs font-medium">
        {renderPageNumbers()}
      </ol>
    </nav>
  );
}
