const express = require('express');
const router = express.Router();
const { getTestimonials } = require('../../controllers/public/reviewController');

router.get('/testimonials', getTestimonials);

module.exports = router;
