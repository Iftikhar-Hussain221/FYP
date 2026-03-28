// const express = require('express');
// const router = express.Router();
// const {
//   getMyCars,
//   getMyCar,
//   updateMyCar,
//   uploadImages,
//   deleteImage,
//   updateAvailability,
//   removeUnavailableDate,
//   checkAvailability,
//   getMyCarBookings,
//   updateBookingStatus,
//   getDashboardStats,
//   getEarningsReport
// } = require('../../controllers/partner/carPartnerController');

// const { protect } = require('../../middleware/auth');
// const { authorize } = require('../../middleware/roleCheck');
// const { uploadCarImages } = require('../../middleware/upload');

// router.use(protect, authorize('car_partner'));

// router.get('/dashboard/stats', getDashboardStats);
// router.get('/earnings', getEarningsReport);
// router.get('/', getMyCars);
// router.get('/:id', getMyCar);
// router.put('/:id', updateMyCar);

// router.post('/:id/images', uploadCarImages, uploadImages);
// router.delete('/:id/images/:imageId', deleteImage);

// router.patch('/:id/availability', updateAvailability);
// router.delete('/:id/unavailable-dates/:dateId', removeUnavailableDate);
// router.post('/:id/check-availability', checkAvailability);

// router.get('/:id/bookings', getMyCarBookings);
// router.patch('/:carId/bookings/:bookingId/status', updateBookingStatus);

// module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getMyCars,
  getMyCar,
  updateMyCar,
  uploadImages,
  deleteImage,
  updateAvailability,
  removeUnavailableDate,
  checkAvailability,
  getMyCarBookings,
  updateBookingStatus,
  getDashboardStats,
  getEarningsReport,
  getRecentBookings,
  getAllBookings,
  getBookingDetails
} = require('../../controllers/partner/carPartnerController');

const { protect } = require('../../middleware/auth');
const { authorize } = require('../../middleware/roleCheck');
const { uploadCarImages } = require('../../middleware/upload');

// All routes require authentication and car_partner role
router.use(protect, authorize('car_partner'));

// Dashboard and reports
router.get('/dashboard/stats', getDashboardStats);
router.get('/recent-bookings', getRecentBookings);
router.get('/earnings', getEarningsReport);

// Car management
router.get('/bookings', getAllBookings);
router.get('/', getMyCars);
router.get('/:id', getMyCar);
router.put('/:id', uploadCarImages, updateMyCar);

// Image management
router.post('/:id/images', uploadCarImages, uploadImages);
router.delete('/:id/images/:imageId', deleteImage);

// Availability management
router.patch('/:id/availability', updateAvailability);
router.delete('/:id/unavailable-dates/:dateId', removeUnavailableDate);
router.post('/:id/check-availability', checkAvailability);

// Booking management
router.get('/bookings/:id', getBookingDetails);
router.get('/:id/bookings', getMyCarBookings);
router.patch('/:carId/bookings/:bookingId/status', updateBookingStatus);

module.exports = router;