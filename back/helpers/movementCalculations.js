function calculateSavingsPercentage (income, expense) {
  const incomeNum = income || 0
  const expenseNum = expense || 0
  if (incomeNum > 0) {
    return (((incomeNum - expenseNum) / incomeNum) * 100).toFixed(1)
  }
  return '0'
}

function calculatePercentageChange (current, previous, { useAbsDenominator = false } = {}) {
  const currentNum = Number(current) || 0
  const previousNum = Number(previous) || 0

  if (previousNum !== 0) {
    const denominator = useAbsDenominator ? Math.abs(previousNum) : previousNum
    return (((currentNum - previousNum) / denominator) * 100).toFixed(1)
  } else if (currentNum !== 0) {
    return '100'
  }
  return '0'
}

module.exports = {
  calculateSavingsPercentage,
  calculatePercentageChange
}
