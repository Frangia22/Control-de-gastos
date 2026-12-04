function parseStoredJson (value) {
  if (value == null || typeof value === 'object') {
    return { ok: true, value }
  }
  if (typeof value !== 'string') {
    return { ok: false }
  }

  try {
    const parsed = JSON.parse(value)
    if (parsed == null || typeof parsed !== 'object') {
      return { ok: false }
    }
    return { ok: true, value: parsed }
  } catch {
    return { ok: false }
  }
}

function readStoredJson (value) {
  const parsed = parseStoredJson(value)
  return parsed.ok ? parsed.value : value
}

module.exports = {
  parseStoredJson,
  readStoredJson
}
