const express = require('express');
const router = express.Router();
const {
    getAllDestinations,
    createDestination,
    updateDestination,
    deleteDestination
} = require('../../controllers/admin/destinationController');

const { protect } = require('../../middleware/auth');
const { authorize } = require('../../middleware/roleCheck');

// All routes require authentication and admin role
router.use(protect, authorize('admin'));

router.route('/')
    .get(getAllDestinations)
    .post(createDestination);

router.route('/:id')
    .put(updateDestination)
    .delete(deleteDestination);

module.exports = router;
