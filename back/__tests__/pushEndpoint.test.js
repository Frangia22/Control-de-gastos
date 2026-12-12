const { assertPushEndpoint } = require('../helpers/pushEndpoint')

describe('endpoint de push', () => {
  it('acepta un host de un servicio conocido', () => {
    expect(() => assertPushEndpoint('https://fcm.googleapis.com/fcm/send/abc')).not.toThrow()
    expect(() => assertPushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/abc')).not.toThrow()
  })

  it('rechaza http, loopback y hosts desconocidos', () => {
    expect(() => assertPushEndpoint('http://fcm.googleapis.com/fcm/send/abc')).toThrow(/no está permitido/)
    expect(() => assertPushEndpoint('https://127.0.0.1/push')).toThrow(/no está permitido/)
    expect(() => assertPushEndpoint('https://evil.example/push')).toThrow(/no está permitido/)
  })
})
