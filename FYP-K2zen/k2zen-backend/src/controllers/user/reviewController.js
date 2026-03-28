const Review = require('../../models/Review');
const Booking = require('../../models/Booking');
const AppError = require('../../utils/AppError');
const catchAsync = require('../../utils/catchAsync');

// @desc    Submit a testimonial/review from user dashboard
// @route   POST /api/user/reviews
// @access  Private
exports.submitTestimonial = catchAsync(async (req, res, next) => {
  const { rating, comment, title, reviewType, itemId, bookingId } = req.body;

  // Validate input
  if (!rating || !comment || !reviewType || !itemId) {
    return next(new AppError('Please provide rating, comment, reviewType, and itemId', 400));
  }

  // Check if review already exists for this booking/item to prevent duplicates
  // Not all testimonials might be strictly tied to a booking in some systems, 
  // but based on Review.js we have a unique index: user and itemId.
  const existingReview = await Review.findOne({
    user: req.user.id,
    itemId: itemId
  });

  if (existingReview) {
    return next(new AppError('You have already submitted a review for this item', 400));
  }

  // Optionally verify if user has actually booked this item
  // if (bookingId) {
  //    // verify booking belongs to user
  // }

  // Determine status: ratings >= 3 are auto-approved
  const isAutoApproved = rating >= 3;

  const review = await Review.create({
    user: req.user.id,
    booking: bookingId || null,
    reviewType,
    itemId,
    rating,
    title,
    comment,
    status: isAutoApproved ? 'approved' : 'pending',
    verified: isAutoApproved // Auto-verified if auto-approved
  });

  res.status(201).json({
    success: true,
    data: review,
    message: isAutoApproved 
      ? 'Testimonial submitted successfully!' 
      : 'Testimonial submitted and is pending approval'
  });
});

// @desc    Check if user has submitted any review
// @route   GET /api/user/reviews/status
// @access  Private
exports.checkUserReviewStatus = catchAsync(async (req, res, next) => {
  // For the dashboard prompt, we just want to know if they have ANY review
  // or maybe if they have a booking that hasn't been reviewed yet.
  // For simplicity, let's just check if they have at least one review.
  const reviewCount = await Review.countDocuments({ user: req.user.id });

  // Optional: find eligible bookings that need reviews
  const completedBookings = await Booking.find({ 
    user: req.user.id, 
    status: 'completed' // Or whatever status means they can review
  });

  // Basic check: if they have 0 reviews, they haven't submitted one
  const hasSubmittedReview = reviewCount > 0;

  res.status(200).json({
    success: true,
    data: {
      hasSubmittedReview,
      reviewCount,
      // eligibleBookingsCount: completedBookings.length
    }
  });
});
