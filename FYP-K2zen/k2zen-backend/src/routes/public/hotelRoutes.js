const express = require('express');
const router = express.Router();
const hotelController = require('../../controllers/public/hotelController');

router.get('/', hotelController.getAllHotels);
router.get('/featured', hotelController.getFeaturedHotels);
router.get('/:id', hotelController.getHotelById);

module.exports = router;
