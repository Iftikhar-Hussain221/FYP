const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../../controllers/admin/dashboardController');
const { protect } = require('../../middleware/auth');
const { authorize } = require('../../middleware/roleCheck');

// All routes require authentication and admin role
router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);

module.exports = router;
