const express = require('express');
const router = express.Router();
const { submitTestimonial, checkUserReviewStatus } = require('../../controllers/user/reviewController');

const { protect } = require('../../middleware/auth');
const { authorize } = require('../../middleware/roleCheck');

// All routes require authentication and user role
router.use(protect, authorize('user'));

router.get('/status', checkUserReviewStatus);
router.post('/', submitTestimonial);

module.exports = router;
