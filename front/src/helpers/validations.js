export const validateRequired = (value, fieldName) => {
  return String(value) ? '' : `${fieldName} es requerido`
}
export const validateIsNumber = (value, fieldName) => {
  return !isNaN(value) && value > 0 ? '' : `${fieldName} debe ser un numero`
}
export const validateEmail = (value) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const regexUsername = /^[a-zA-Z0-9_-]{4,}$/
  if (value.includes('@')) {
    return emailRegex.test(value) ? '' : 'Ingrese un correo electrónico válido'
  } else {
    return regexUsername.test(value) ? '' : 'Ingrese un username válido, debe tener al menos 4 caracteres'
  }
}
export const validatePassword = (value) => {
  const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&+=!.]).{8,}$/
  return passwordRegex.test(value) ? '' : 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un carácter especial'
}
export const validateMinLength = (value, length, fieldName) => {
  return value.length < length ? `${fieldName} debe ser mayor a ${length} caracteres` : ''
}
export const validateMaxLength = (value, length, fieldName) => {
  return value.length > length ? `${fieldName} debe ser menor a ${length} caracteres` : ''
}
