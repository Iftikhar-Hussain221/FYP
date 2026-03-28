const User = require('../../models/User');
const Booking = require('../../models/Booking');
const Review = require('../../models/Review');
const AppError = require('../../utils/AppError');
const catchAsync = require('../../utils/catchAsync');
const { uploadToCloudinary, deleteFromCloudinary } = require('../../config/cloudinary');

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private/User
exports.getProfile = catchAsync(async (req, res, next) => {
  const mongoose = require('mongoose');
  const userId = new mongoose.Types.ObjectId(req.user.id);

  try {
    const user = await User.findById(req.user.id)
      .select('-password -resetPasswordToken -resetPasswordExpire');

    // Get user statistics
    const stats = await Booking.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          totalSpent: { $sum: '$finalAmount' },
          completedBookings: {
            $sum: { $cond: [{ $eq: ['$bookingStatus', 'completed'] }, 1, 0] }
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ['$bookingStatus', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    // Get recent activity
    const recentBookings = await Booking.find({ user: req.user.id })
      .populate('package', 'title')
      .populate('hotel', 'name')
      .populate('car', 'make model')
      .sort('-createdAt')
      .limit(5);

    let reviews = [];
    try {
      reviews = await Review.find({ user: req.user.id })
        .populate('itemId')
        .sort('-createdAt')
        .limit(5);
    } catch (reviewErr) {
      console.error("Error fetching reviews in getProfile:", reviewErr);
    }

    res.status(200).json({
      success: true,
      data: {
        user,
        stats: stats[0] || {
          totalBookings: 0,
          totalSpent: 0,
          completedBookings: 0,
          cancelledBookings: 0
        },
        recentActivity: {
          bookings: recentBookings,
          reviews: reviews
        }
      }
    });
  } catch (error) {
    console.error("Error in getProfile:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Update profile
// @route   PUT /api/user/profile
// @access  Private/User
exports.updateProfile = catchAsync(async (req, res, next) => {
  const { name, phone, address, city, country } = req.body;

  const user = await User.findById(req.user.id);

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (address) user.address = address;
  if (city) user.city = city;
  if (country) user.country = country;

  await user.save();

  res.status(200).json({
    success: true,
    data: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      country: user.country,
      profileImage: user.profileImage
    },
    message: 'Profile updated successfully'
  });
});

// @desc    Upload profile image
// @route   POST /api/user/profile/image
// @access  Private/User
// exports.uploadProfileImage = catchAsync(async (req, res, next) => {
//   if (!req.file) {
//     return next(new AppError('Please upload an image', 400));
//   }

//   const user = await User.findById(req.user.id);

//   // Delete old image if exists and not default
//   if (user.profileImage && user.profileImage !== 'default.jpg') {
//     try {
//       const publicId = user.profileImage.split('/').pop().split('.')[0];
//       await deleteFromCloudinary(`users/${publicId}`);
//     } catch (error) {
//       console.log('Error deleting old image:', error);
//     }
//   }

//   // Upload new image
//   const result = await uploadToCloudinary(req.file.path, 'users');

//   user.profileImage = result.url;
//   await user.save();

//   res.status(200).json({
//     success: true,
//     data: {
//       profileImage: result.url
//     },
//     message: 'Profile image uploaded successfully'
//   });
// });
exports.uploadProfileImage = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload an image', 400));
  }

  const user = await User.findById(req.user.id);

  // Create URL for the uploaded file
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const imageUrl = `${baseUrl}/uploads/users/${req.file.filename}`;

  user.profileImage = imageUrl;
  await user.save();

  res.status(200).json({
    success: true,
    data: {
      profileImage: imageUrl
    },
    message: 'Profile image uploaded successfully'
  });
});

// @desc    Delete profile image
// @route   DELETE /api/user/profile/image
// @access  Private/User
exports.deleteProfileImage = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (user.profileImage && user.profileImage !== 'default.jpg') {
    try {
      const publicId = user.profileImage.split('/').pop().split('.')[0];
      await deleteFromCloudinary(`users/${publicId}`);
    } catch (error) {
      console.log('Error deleting image:', error);
    }
  }

  user.profileImage = 'default.jpg';
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile image deleted successfully'
  });
});

// @desc    Change password
// @route   POST /api/user/profile/change-password
// @access  Private/User
exports.changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select('+password');

  // Check current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return next(new AppError('Current password is incorrect', 401));
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully'
  });
});

// @desc    Get user statistics
// @route   GET /api/user/profile/stats
// @access  Private/User
exports.getUserStats = catchAsync(async (req, res, next) => {
  const mongoose = require('mongoose');
  const userId = new mongoose.Types.ObjectId(req.user.id);

  const statsResult = await Booking.aggregate([
    { $match: { user: userId } },
    {
      $facet: {
        overview: [
          {
            $group: {
              _id: null,
              totalBookings: { $sum: 1 },
              totalSpent: { $sum: '$finalAmount' },
              averageSpent: { $avg: '$finalAmount' }
            }
          }
        ],
        byStatus: [
          {
            $group: {
              _id: '$bookingStatus',
              count: { $sum: 1 },
              amount: { $sum: '$finalAmount' }
            }
          }
        ]
      }
    }
  ]);

  // Safely extract stats
  const overview = statsResult[0]?.overview?.[0] || {
    totalBookings: 0,
    totalSpent: 0,
    averageSpent: 0
  };

  const statusArray = statsResult[0]?.byStatus || [];
  const statusMap = statusArray.reduce((acc, curr) => {
    acc[curr._id] = curr.count;
    return acc;
  }, {});

  const formattedStats = {
    totalBookings: overview.totalBookings,
    totalSpent: overview.totalSpent,
    pendingBookings: statusMap['pending'] || 0,
    completedBookings: statusMap['completed'] || 0,
    cancelledBookings: statusMap['cancelled'] || 0,
  };

  // Get review stats
  const reviewStats = await Review.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      bookings: formattedStats,
      reviews: reviewStats[0] || { totalReviews: 0, averageRating: 0 }
    }
  });
});

// @desc    Get user's wishlist (if implemented)
// @route   GET /api/user/profile/wishlist
// @access  Private/User
exports.getWishlist = catchAsync(async (req, res, next) => {
  // This would require a Wishlist model
  // For now, return empty array
  res.status(200).json({
    success: true,
    data: []
  });
});

// @desc    Add to wishlist
// @route   POST /api/user/profile/wishlist
// @access  Private/User
exports.addToWishlist = catchAsync(async (req, res, next) => {
  const { type, itemId } = req.body;

  // Validate
  if (!['package', 'hotel', 'car'].includes(type)) {
    return next(new AppError('Invalid item type', 400));
  }

  // This would add to wishlist in database
  // For now, return success

  res.status(200).json({
    success: true,
    message: 'Added to wishlist'
  });
});

// @desc    Remove from wishlist
// @route   DELETE /api/user/profile/wishlist/:type/:itemId
// @access  Private/User
exports.removeFromWishlist = catchAsync(async (req, res, next) => {
  const { type, itemId } = req.params;

  res.status(200).json({
    success: true,
    message: 'Removed from wishlist'
  });
});