const getMonth = () => {
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth()
  const currentDay = currentDate.getDate()
  const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1
  const currentYear = currentDate.getFullYear()
  let startOfMonth, endOfMonth
  if (currentDay >= 27) {
    startOfMonth = new Date(currentYear, currentMonth, 27)
    endOfMonth = new Date(currentYear, nextMonth, 27)
  } else {
    startOfMonth = new Date(currentYear, currentMonth - 1, 27)
    endOfMonth = new Date(currentYear, currentMonth, 27)
  }
  return { startOfMonth, endOfMonth }
}
module.exports = {
  getMonth
}
