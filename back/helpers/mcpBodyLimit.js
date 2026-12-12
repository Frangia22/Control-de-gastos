const express = require('express')

const MCP_MAX_BODY_BYTES = 64 * 1024

function isMcpTransport (path) {
  return path === '/v1/mcp' || path === '/v1/mcp/'
}

const parseMcpJson = express.json({ limit: MCP_MAX_BODY_BYTES })
const parseJson = express.json({ limit: '100kb' })

function jsonParser (req, res, next) {
  const parser = isMcpTransport(req.path) ? parseMcpJson : parseJson
  parser(req, res, (err) => {
    if (err && isMcpTransport(req.path) && (err.status === 413 || err.type === 'entity.too.large')) {
      return res.status(413).json({
        error: 'PAYLOAD_TOO_LARGE',
        message: 'El cuerpo de la solicitud supera el tamaño permitido.'
      })
    }
    next(err)
  })
}

module.exports = {
  jsonParser,
  MCP_MAX_BODY_BYTES
}
