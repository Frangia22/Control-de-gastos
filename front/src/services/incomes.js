const API_URL = 'http://localhost:4001/v1/'
export const getIncomes = (rows) => {
  return fetch(`${API_URL}/movements/?size=${rows || 5}`)
    .then((response) => response.json())
    .then((data) => {
      const { dataRow } = data
      return dataRow
    })
}
