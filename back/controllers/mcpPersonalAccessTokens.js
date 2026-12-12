const {
  createPersonalAccessToken,
  listPersonalAccessTokens,
  revokePersonalAccessToken
} = require('../services/mcpPersonalAccessTokens')
const { describeError } = require('../helpers/publicError')

const createToken = async (req, res) => {
  try {
    const label = req.body?.label?.trim()
    if (!label) {
      return res.status(400).json({ message: 'La etiqueta es obligatoria.' })
    }

    const result = await createPersonalAccessToken(req.user.idUser, label)
    return res.status(201).json(result)
  } catch (error) {
    const { status, message } = describeError(error, 'Create personal access token')
    return res.status(status).json({ message })
  }
}

const listTokens = async (req, res) => {
  try {
    const tokens = await listPersonalAccessTokens(req.user.idUser)
    return res.json(tokens)
  } catch (error) {
    const { status, message } = describeError(error, 'List personal access tokens')
    return res.status(status).json({ message })
  }
}

const revokeToken = async (req, res) => {
  try {
    await revokePersonalAccessToken(req.user.idUser, Number(req.params.tokenId))
    return res.status(204).send()
  } catch (error) {
    const { status, message } = describeError(error, 'Revoke personal access token')
    return res.status(status).json({ message })
  }
}

module.exports = {
  createToken,
  listTokens,
  revokeToken
}
