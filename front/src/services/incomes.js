const API_URL = 'http://localhost:4001/v1/'
export const getIncomes = () => {
  return fetch(`${API_URL}/movements`)
    .then((response) => response.json())
    .then((data) => {
      const { dataRow } = data
      return dataRow
    })
}
