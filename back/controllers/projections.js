const { projectionsService } = require('../services')

const getProjections = async (req, res) => {
  const result = await projectionsService.getProjections(req)
  res.status(200).json(result)
}

module.exports = {
  getProjections
}
