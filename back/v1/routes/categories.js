const express = require('express')
const router = express.Router()
const { categoriesController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')

router.get('/', checkToken, (req, res, next) => {
  res.set('Cache-Control', 'private, max-age=300')
  next()
}, categoriesController.getAllCategories)

module.exports = router
