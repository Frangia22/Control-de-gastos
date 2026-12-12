const MOVEMENT_OPTIONAL_TEXT_MIN = 3
const MOVEMENT_OPTIONAL_TEXT_MAX = 255

const validateMovementData = async (field) => {
  const errors = {}
  const minLength = 3
  const maxLength = 120
  if (!validateRequired(field.amount)) {
    errors.amount = 'El monto no puede estar vacío.'
  } else if (!validateIsNumber(field.amount)) {
    errors.amount = 'El monto debe ser un número.'
  } else if (Number(field.amount) <= 0) {
    errors.amount = 'El monto debe ser mayor a cero.'
  }
  if (!validateRequired(field.detail)) {
    errors.detail = 'El detalle no puede estar vacío.'
  } else if (!validateMinLength(field.detail, minLength)) {
    errors.detail = `El detalle debe ser mayor a ${minLength} caracteres`
  } else if (!validateMaxLength(field.detail, maxLength)) {
    errors.detail = `El detalle debe ser menor a ${maxLength} caracteres`
  }
  if (!validateRequired(field.date)) {
    errors.date = 'Fecha no puede estar vacío.'
  }
  if (!validateRequired(field.idWayToPay)) {
    errors.idWayToPay = 'Metodo de pago no puede estar vacío.'
  }
  if (!validateOptionalField(field.reference, MOVEMENT_OPTIONAL_TEXT_MIN, MOVEMENT_OPTIONAL_TEXT_MAX)) {
    errors.reference = `La referencia debe tener entre ${MOVEMENT_OPTIONAL_TEXT_MIN} y ${MOVEMENT_OPTIONAL_TEXT_MAX} caracteres`
  }
  if (!validateOptionalField(field.notes, MOVEMENT_OPTIONAL_TEXT_MIN, MOVEMENT_OPTIONAL_TEXT_MAX)) {
    errors.notes = `Las notas deben tener entre ${MOVEMENT_OPTIONAL_TEXT_MIN} y ${MOVEMENT_OPTIONAL_TEXT_MAX} caracteres`
  }
  return errors
}
const validateUserData = async (field, typeForm) => {
  const errors = {}
  const minLength = 3
  const maxLength = 40
  if (!validateRequired(field.username)) {
    errors.username = 'El username no puede estar vacío.'
  } else if (!validateMaxLength(field.username, maxLength)) {
    errors.username = `El username debe ser menor a ${maxLength} caracteres`
  } else if (!validateMinLength(field.username, minLength)) {
    errors.username = `El username debe ser mayor a ${minLength} caracteres`
  } else if (!validateEmail(field.username)) {
    errors.username = 'Ingrese un username válido, debe tener al menos 4 caracteres'
  }
  if (!validateRequired(field.email)) {
    errors.email = 'El email no puede estar vacío'
  } else if (!validateEmail(field.email)) {
    errors.email = 'Ingrese un correo electrónico válido'
  } else if (!validateMinLength(field.email, minLength)) {
    errors.email = `El email debe ser mayor a ${minLength} caracteres`
  } else if (!validateMaxLength(field.email, maxLength)) {
    errors.email = `El email debe ser menor a ${maxLength} caracteres`
  }
  if (!typeForm) {
    if (!validateRequired(field.password)) {
      errors.password = 'La password no puede estar vacía'
    } else if (!validatePassword(field.password)) {
      errors.password = 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un carácter especial'
    }
  }
  if (typeForm) {
    if (!validateRequired(field.firstname)) {
      errors.firstname = 'Nombre no puede estar vacio'
    } else if (!validateOptionalField(field.firstname, minLength, maxLength)) {
      errors.firstname = `Nombre debe tener entre ${minLength} y ${maxLength} caracteres`
    }
    if (!validateRequired(field.lastname)) {
      errors.lastname = 'Apellido no puede estar vacio'
    } else if (!validateOptionalField(field.lastname, minLength, maxLength)) {
      errors.lastname = `Apellido debe tener entre ${minLength} y ${maxLength} caracteres`
    }
  }
  return errors
}
function validateIsNumber (value) {
  return !isNaN(value)
}
function validateRequired (value) {
  return !!value
}
function validateMinLength (value, minLength) {
  return !!value && value.length >= minLength
}
function validateMaxLength (value, maxLength) {
  return !!value && value.length <= maxLength
}
function validateOptionalField (value, minLength, maxLength) {
  if (!value) {
    return true
  }
  return value.length >= minLength && value.length <= maxLength
}
function validatePassword (value) {
  const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&+=!.]).{8,}$/
  return passwordRegex.test(value)
}
function validateEmail (value) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const regexUsername = /^[a-zA-Z0-9_-]{4,}$/
  if (value.includes('@')) {
    return emailRegex.test(value)
  } else {
    return regexUsername.test(value)
  }
}
module.exports = {
  validateMovementData,
  validateUserData,
  validatePassword,
  MOVEMENT_OPTIONAL_TEXT_MAX
}
