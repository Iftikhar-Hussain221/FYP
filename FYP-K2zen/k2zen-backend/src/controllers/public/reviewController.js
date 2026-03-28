const Review = require('../../models/Review');
const catchAsync = require('../../utils/catchAsync');

// @desc    Get public testimonials (approved reviews with rating > 3)
// @route   GET /api/public/testimonials
// @access  Public
exports.getTestimonials = catchAsync(async (req, res, next) => {
  const limit = parseInt(req.query.limit) || 12;

  const testimonials = await Review.find({
    rating: { $gte: 3 },
    status: 'approved',
    comment: { $exists: true, $ne: '' }
  })
    .populate('user', 'name profileImage')
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .select('user rating title comment reviewType createdAt verified');

  res.status(200).json({
    success: true,
    count: testimonials.length,
    data: testimonials
  });
});
