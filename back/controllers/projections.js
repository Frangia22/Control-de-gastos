const { projectionsService } = require('../services')

const getProjections = async (req, res) => {
  try {
    const projections = await projectionsService.getProjections(req)
    res.status(200).json(projections)
  } catch (error) {
    res.status(500).json({ error: 'Error calculating projections' })
  }
}

module.exports = {
  getProjections
}
