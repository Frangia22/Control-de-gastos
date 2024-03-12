export const validateRequired = (value, fieldName) => {
  return String(value) ? '' : `${fieldName} es requerido`
}
export const validateIsNumber = (value, fieldName) => {
  return !isNaN(value) && value > 0 ? '' : `${fieldName} debe ser un numero`
}
export const validateEmail = (value) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(value) ? '' : 'Ingrese un correo electrónico válido'
}
export const validatePassword = (value) => {
  const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&+=!.]).{8,}$/
  return passwordRegex.test(value) ? '' : 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un carácter especial'
}
