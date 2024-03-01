export const validateRequired = (value, fieldName) => {
  return value.trim() ? '' : `${fieldName} es requerido`
}
export const validateIsNumber = (value, fieldName) => {
  return !isNaN(value) && value > 0 ? '' : `${fieldName} debe ser un numero`
}
