const { httpError } = require('./httpError')

const ALLOWED_HOSTS = [
  'fcm.googleapis.com',
  'updates.push.services.mozilla.com',
  'web.push.apple.com',
  'notify.windows.com'
]

function isPrivateHostname (hostname) {
  const host = String(hostname || '').replace(/^\[|\]$/g, '').toLowerCase()
  if (host === 'localhost' || host.endsWith('.localhost') || host === '::1') return true
  const match = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host)
  if (!match) return false
  const a = Number(match[1])
  const b = Number(match[2])
  if (a === 0 || a === 10 || a === 127) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  return false
}

function hostAllowed (hostname) {
  const host = hostname.toLowerCase()
  return ALLOWED_HOSTS.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))
}

function assertPushEndpoint (endpoint) {
  let url
  try {
    url = new URL(endpoint)
  } catch (error) {
    throw httpError('El endpoint de push no es válido', 400)
  }
  if (url.protocol !== 'https:' || isPrivateHostname(url.hostname) || !hostAllowed(url.hostname)) {
    throw httpError('El endpoint de push no está permitido', 400)
  }
}

module.exports = { assertPushEndpoint }
