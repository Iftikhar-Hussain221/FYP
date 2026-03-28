const express = require('express');
const router = express.Router();
const packageController = require('../../controllers/public/packageController');

router.get('/destinations', packageController.getUniqueDestinations);
router.get('/all-destinations', packageController.getAllDestinations);
router.get('/all-categories', packageController.getAllCategories);
router.get('/featured', packageController.getFeaturedPackages);
router.get('/:id', packageController.getPackageById);
router.get('/', packageController.getPublicPackages);

module.exports = router;
