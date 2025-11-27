const { categoriesService } = require('../services')

const getAllCategories = async (req, res) => {
  try {
    const categories = await categoriesService.getAllCategories()
    categories.length > 0
      ? res.status(200).json(categories)
      : res.status(200).json({ message: 'No categories found', data: [] })
  } catch (error) {
    res.status(500).json({ error: 'Error fetching categories' })
  }
}

module.exports = {
  getAllCategories
}
