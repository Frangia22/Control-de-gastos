const getMonth = () => {
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth()
  const nextMonth = currentMonth === 11 ? 0 : currentMonth - 1
  const currentYear = currentDate.getFullYear()
  const startOfMonth = new Date(currentYear, nextMonth, 27)
  const endOfMonth = new Date(currentYear, currentMonth, 27)
  return { startOfMonth, endOfMonth }
}
module.exports = {
  getMonth
}
