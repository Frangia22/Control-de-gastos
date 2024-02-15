const express = require('express')
const { movementsController } = require('../../controllers')
const router = express.Router()

router.get('/', movementsController.getAllMovements)
router.get('/:id', movementsController.getOneMovement)
module.exports = router
