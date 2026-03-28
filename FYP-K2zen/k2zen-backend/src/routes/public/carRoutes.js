const express = require('express');
const router = express.Router();
const carController = require('../../controllers/public/carController');

router.get('/', carController.getCars);
router.get('/featured', carController.getFeaturedCars);
router.get('/:id', carController.getCar);

module.exports = router;
