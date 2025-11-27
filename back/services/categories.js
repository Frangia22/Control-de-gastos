const { Category } = require('../models')

const getAllCategories = async () => {
  try {
    const categories = await Category.findAll()
    return categories
  } catch (error) {
    throw new Error(error)
  }
}

module.exports = {
  getAllCategories
}
