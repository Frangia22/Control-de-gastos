const express = require('express')
const { mcpAuthMiddleware } = require('../../helpers/mcpAuth')
const { mcpRateLimit } = require('../../helpers/mcpRateLimit')
const { handleMcpRequest } = require('../../mcp/server')

const router = express.Router()

router.post('/', mcpRateLimit, mcpAuthMiddleware, async (req, res) => {
  try {
    await handleMcpRequest(req, res)
  } catch (error) {
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'No se pudo procesar la solicitud MCP.'
    })
  }
})

router.get('/', mcpRateLimit, mcpAuthMiddleware, async (req, res) => {
  try {
    await handleMcpRequest(req, res)
  } catch (error) {
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'No se pudo procesar la solicitud MCP.'
    })
  }
})

module.exports = router
