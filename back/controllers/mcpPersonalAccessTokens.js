const {
  createPersonalAccessToken,
  listPersonalAccessTokens,
  revokePersonalAccessToken
} = require('../services/mcpPersonalAccessTokens')

const createToken = async (req, res) => {
  try {
    const label = req.body?.label?.trim()
    if (!label) {
      return res.status(400).json({ message: 'La etiqueta es obligatoria.' })
    }

    const result = await createPersonalAccessToken(req.user.idUser, label)
    return res.status(201).json(result)
  } catch (error) {
    return res.status(error.statusCode || 500).json({ message: error.message })
  }
}

const listTokens = async (req, res) => {
  try {
    const tokens = await listPersonalAccessTokens(req.user.idUser)
    return res.json(tokens)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

const revokeToken = async (req, res) => {
  try {
    await revokePersonalAccessToken(req.user.idUser, Number(req.params.tokenId))
    return res.status(204).send()
  } catch (error) {
    return res.status(error.statusCode || 500).json({ message: error.message })
  }
}

module.exports = {
  createToken,
  listTokens,
  revokeToken
}
