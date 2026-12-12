let client

function getRedis () {
  if (process.env.VITEST || !process.env.REDIS_URL) return null
  if (!client) {
    const Redis = require('ioredis')
    client = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      lazyConnect: true
    })
    client.on('error', () => {})
  }
  return client
}

module.exports = { getRedis }
