const MESSAGES = {
  UNAUTHORIZED: 'Debés completar el flujo OAuth para usar las herramientas MCP.',
  TOKEN_INVALID: 'El token de acceso MCP no es válido o expiró.',
  TOKEN_REVOKED: 'La conexión de IA fue revocada. Volvé a autorizar el cliente.',
  CATEGORY_REQUIRED: 'La categoría es obligatoria para registrar ingresos y egresos.',
  WAY_TO_PAY_REQUIRED: 'La forma de pago es obligatoria para registrar ingresos y egresos.',
  CATEGORY_AMBIGUOUS: (name) => `Hay varias categorías que coinciden con «${name}». Indicá el nombre exacto.`,
  CATEGORY_NOT_FOUND: (name) => `No encontramos una categoría llamada «${name}».`,
  WAY_TO_PAY_AMBIGUOUS: (name) => `Hay varias formas de pago que coinciden con «${name}». Indicá el nombre exacto.`,
  WAY_TO_PAY_NOT_FOUND: (name) => `No encontramos una forma de pago llamada «${name}».`,
  WALLET_AMBIGUOUS: (name) => `Hay varias wallets que coinciden con «${name}». Indicá el nombre exacto.`,
  WALLET_NOT_FOUND: (name) => `No encontramos una wallet llamada «${name}».`,
  INVALID_AMOUNT: 'El monto debe ser mayor a cero.',
  INVALID_CURRENCY: 'La moneda no está en el catálogo permitido.',
  OPERATION_EXPIRED: 'La operación pendiente expiró. Generá una nueva propuesta.',
  OPERATION_NOT_FOUND: 'No encontramos la operación pendiente indicada.',
  PAYLOAD_UNREADABLE: 'No se pudieron leer los datos de la operación pendiente.',
  OPERATION_ALREADY_CONFIRMED: 'La operación ya había sido registrada.',
  INSUFFICIENT_BALANCE: (currency, available) => `Saldo insuficiente en ${currency}. Disponible: ${available}.`,
  PENDING_INVALIDATED: 'La operación pendiente fue invalidada por una propuesta más reciente.',
  CONVERSION_UNAVAILABLE: 'No se pudieron calcular los totales convertidos.',
  EMPTY_MOVEMENTS: 'No hay movimientos del flujo mensual para mostrar.',
  MOVEMENTS_TRUNCATED: 'Mostrando los últimos 20 movimientos. Hay registros adicionales no incluidos.',
  MONTHLY_SUMMARY_UTC_NOTE: 'Totales convertidos a ARS con cotización vigente. El período usa mes calendario UTC.',
  SAVINGS_TOTAL_OK: 'Total ahorrado consolidado en ARS.',
  PROPOSE_CONFIRM_HINT: 'Revisá el resumen. Para guardar, confirmá con confirmWrite usando el pendingOperationId.',
  EXPENSE_CONFIRMED: 'Egreso registrado correctamente.',
  INCOME_CONFIRMED: 'Ingreso registrado correctamente.',
  SAVINGS_DEPOSIT_CONFIRMED: 'Depósito de ahorro registrado correctamente.',
  SAVINGS_WITHDRAWAL_CONFIRMED: 'Retiro de ahorro registrado correctamente.',
  OAUTH_DENIED: 'No autorizaste el acceso del cliente de IA.',
  INVALID_PKCE: 'El código de autorización o el verifier PKCE no son válidos.',
  CLIENT_NOT_FOUND: 'El cliente OAuth no está registrado.',
  INVALID_CLIENT: 'El cliente OAuth no es válido.',
  MOVEMENT_NOT_FOUND: 'No encontramos ese movimiento.',
  NO_CHANGES: 'Indicá al menos un dato para corregir.',
  MOVEMENT_UPDATED: 'Movimiento actualizado correctamente.',
  MOVEMENT_DELETED: 'Movimiento borrado correctamente.',
  BUDGET_SAVED: 'Presupuesto guardado correctamente.',
  WALLET_CREATED: 'Wallet creada correctamente.'
}

function getMcpMessage (code, ...args) {
  const entry = MESSAGES[code]
  if (typeof entry === 'function') {
    return entry(...args)
  }
  return entry || 'Ocurrió un error inesperado.'
}

function buildErrorResponse (code, extra = {}) {
  return {
    error: code,
    message: getMcpMessage(code, ...(extra.messageArgs || [])),
    ...extra
  }
}

module.exports = {
  MESSAGES,
  getMcpMessage,
  buildErrorResponse
}
