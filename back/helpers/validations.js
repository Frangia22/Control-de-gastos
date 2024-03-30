const validateMovementData = async (field) => {
  const errors = {}
  const minLength = 3
  const maxLength = 25
  if (!validateRequired(field.amount)) {
    errors.amount = 'El monto no puede estar vacío.'
  } else if (!validateIsNumber(field.amount)) {
    errors.amount = 'El monto debe ser un número.'
  } else if (!validateMinLength(field.amount, minLength)) {
    errors.amount = `El monto debe ser mayor a ${minLength} caracteres`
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
  if (!validateOptionalField(field.reference, minLength, maxLength)) {
    errors.reference = `La referencia debe tener entre ${minLength} y ${maxLength} caracteres`
  }
  if (!validateOptionalField(field.notes, minLength, maxLength)) {
    errors.notes = `Las notas deben tener entre ${minLength} y ${maxLength} caracteres`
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
module.exports = {
  validateMovementData
}
