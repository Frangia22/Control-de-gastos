import { useEffect, useRef, useState } from 'react'

export function useSearch () {
  const [search, setSearch] = useState('')
  const [error, setError] = useState(null)
  const firstSearch = useRef(true)
  useEffect(() => {
    if (firstSearch.current) {
      firstSearch.current = search === ''
    }
    if (search.length < 3 && search.length > 25) {
      setError('No se puede ser mayor a 25 ni menor a 3')
      return
    }
    setError(null)
  }, [search])
  return { search, error, setSearch }
}
