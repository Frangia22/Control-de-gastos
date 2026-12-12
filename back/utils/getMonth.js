/* const getMonth = () => {
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth()
  const currentDay = currentDate.getDate()
  const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1
  const currentYear = currentDate.getFullYear()
  // let startOfMonth, endOfMonth
  /*if (currentDay >= 28) {
    startOfMonth = new Date(currentYear, currentMonth, 29)
    endOfMonth = new Date(currentYear, nextMonth, 29)
  } else {
    startOfMonth = new Date(currentYear, currentMonth - 1, 29)
    endOfMonth = new Date(currentYear, currentMonth, 29)
  }* //*
  const startOfMonth = new Date(currentYear, currentMonth, 1)
  const endOfMonth = new Date(currentYear, currentMonth + 1, 0)
  return { startOfMonth, endOfMonth }
} */
const getMonth = () => {
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth() // Mes actual (0 a 11)
  const currentYear = currentDate.getFullYear() // Año actual

  // Inicio del mes actual: siempre es el primer día del mes
  const startOfMonth = new Date(currentYear, currentMonth, 1)

  // Fin del mes actual: último día del mes con hora 23:59:59
  const endOfMonth = new Date(currentYear, currentMonth + 1, 0) // Día 0 del próximo mes es el último día del mes actual
  endOfMonth.setHours(23, 59, 59, 999) // Ajustar a la última hora del día

  return { startOfMonth, endOfMonth }
}
const getDate = (month, year = new Date().getFullYear()) => {
  const startOfDayMonth = new Date(year, month - 1, 1)
  const endOfDayMonth = new Date(year, month, 0, 23, 59, 59, 999)

  return { startOfDayMonth, endOfDayMonth }
}

const getPreviousMonth = () => {
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()

  // Previous month calculation
  // If current month is January (0), previous month is December (11) of previous year
  const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1
  const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear

  const startOfPreviousMonth = new Date(previousYear, previousMonth, 1)
  const endOfPreviousMonth = new Date(previousYear, previousMonth + 1, 0)
  endOfPreviousMonth.setHours(23, 59, 59, 999)

  return { startOfPreviousMonth, endOfPreviousMonth }
}

// The month a request asks for (query month 1-12 and year) with the month before
// it. Without either value it is the current month. One without the other, or a
// value out of range, is a 400.
const resolvePeriod = (query = {}) => {
  const { month, year } = query
  if (month === undefined && year === undefined) {
    return { ...getMonth(), ...getPreviousMonth() }
  }
  const parsedMonth = Number(month)
  const parsedYear = Number(year)
  const valid = month !== undefined && year !== undefined &&
    Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12 &&
    Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
  if (!valid) {
    const error = new Error('El período tiene que ser un mes (1 a 12) y un año válidos.')
    error.statusCode = 400
    throw error
  }
  const startOfMonth = new Date(parsedYear, parsedMonth - 1, 1)
  const endOfMonth = new Date(parsedYear, parsedMonth, 0, 23, 59, 59, 999)
  const startOfPreviousMonth = new Date(parsedYear, parsedMonth - 2, 1)
  const endOfPreviousMonth = new Date(parsedYear, parsedMonth - 1, 0, 23, 59, 59, 999)
  return { startOfMonth, endOfMonth, startOfPreviousMonth, endOfPreviousMonth }
}

module.exports = {
  getMonth,
  getDate,
  getPreviousMonth,
  resolvePeriod
}
