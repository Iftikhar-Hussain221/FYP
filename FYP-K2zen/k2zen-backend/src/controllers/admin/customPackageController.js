const CustomPackage = require('../../models/CustomPackage');
const Booking = require('../../models/Booking');
const User = require('../../models/User');
const AppError = require('../../utils/AppError');
const catchAsync = require('../../utils/catchAsync');
const emailService = require('../../utils/emailService');
const { calculateEstimatedPrice } = require('../../utils/priceCalculator');

// @desc    Get all custom package requests
// @route   GET /api/admin/custom-packages
// @access  Private/Admin
exports.getAllCustomPackages = catchAsync(async (req, res, next) => {
  const { 
    page = 1, 
    limit = 10, 
    status, 
    search,
    destination,
    sortBy = '-createdAt' 
  } = req.query;
  
  const skip = (page - 1) * limit;

  const query = {};
  
  if (status) query.status = status;
  if (destination) query.destination = destination;
  
  if (search) {
    const users = await User.find({
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }).select('_id');
    
    const userIds = users.map(u => u._id);
    
    query.$or = [
      { destination: { $regex: search, $options: 'i' } },
      { user: { $in: userIds } }
    ];
  }

  const customPackages = await CustomPackage.find(query)
    .populate('user', 'name email phone')
    .populate('booking')
    .sort(sortBy)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await CustomPackage.countDocuments(query);

  // Get statistics by status
  const stats = await CustomPackage.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalEstimated: { $sum: '$estimatedPrice' },
        totalFinal: { $sum: '$finalPrice' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: customPackages,
    stats: stats.reduce((acc, curr) => {
      acc[curr._id] = {
        count: curr.count,
        totalEstimated: curr.totalEstimated,
        totalFinal: curr.totalFinal
      };
      return acc;
    }, {}),
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

// @desc    Get single custom package
// @route   GET /api/admin/custom-packages/:id
// @access  Private/Admin
exports.getCustomPackage = catchAsync(async (req, res, next) => {
  const customPackage = await CustomPackage.findById(req.params.id)
    .populate('user', 'name email phone address')
    .populate('booking');

  if (!customPackage) {
    return next(new AppError('Custom package request not found', 404));
  }

  // Get user's booking history
  const userBookings = await Booking.find({ 
    user: customPackage.user._id 
  })
    .sort('-createdAt')
    .limit(5);

  res.status(200).json({
    success: true,
    data: {
      ...customPackage.toObject(),
      userBookings
    }
  });
});

// @desc    Update custom package price (Set final price)
// @route   PATCH /api/admin/custom-packages/:id/set-price
// @access  Private/Admin
exports.setFinalPrice = catchAsync(async (req, res, next) => {
  const { finalPrice, adminNotes } = req.body;
  
  const customPackage = await CustomPackage.findById(req.params.id)
    .populate('user');

  if (!customPackage) {
    return next(new AppError('Custom package request not found', 404));
  }

  // Validate price
  if (finalPrice <= 0) {
    return next(new AppError('Final price must be greater than 0', 400));
  }

  // Validate status
  if (!['pending', 'reviewing'].includes(customPackage.status)) {
    return next(new AppError(`Cannot update price for ${customPackage.status} request`, 400));
  }

  customPackage.finalPrice = finalPrice;
  customPackage.adminNotes = adminNotes;
  customPackage.status = 'reviewing';
  await customPackage.save();

  // Send email notification to user
  try {
    await emailService.sendCustomPackageApprovalEmail(customPackage.user, customPackage, finalPrice);
  } catch (error) {
    console.log('Email notification failed:', error.message);
  }

  res.status(200).json({
    success: true,
    data: customPackage,
    message: 'Final price set successfully'
  });
});

// @desc    Approve custom package
// @route   PATCH /api/admin/custom-packages/:id/approve
// @access  Private/Admin
exports.approveCustomPackage = catchAsync(async (req, res, next) => {
  const { paymentMethod = 'online' } = req.body;
  
  const customPackage = await CustomPackage.findById(req.params.id)
    .populate('user');

  if (!customPackage) {
    return next(new AppError('Custom package request not found', 404));
  }

  // Check if price is set
  if (!customPackage.finalPrice) {
    return next(new AppError('Please set final price before approving', 400));
  }

  // Check if already approved
  if (customPackage.status === 'approved') {
    return next(new AppError('Package already approved', 400));
  }

  customPackage.status = 'approved';
  customPackage.paymentMethod = paymentMethod;
  
  // Automate payment status for cash
  if (paymentMethod === 'cash') {
    customPackage.paymentStatus = 'cash_pending';
  }

  await customPackage.save();

  // Create booking record
  const bookingData = {
    user: customPackage.user._id,
    bookingType: 'custom_package',
    customPackage: customPackage._id,
    bookingDetails: {
      startDate: customPackage.duration.startDate,
      endDate: customPackage.duration.endDate,
      numberOfPeople: customPackage.numberOfPeople,
      numberOfDays: customPackage.duration.totalDays
    },
    contactInfo: {
      fullName: customPackage.user.name,
      email: customPackage.user.email,
      phone: customPackage.user.phone
    },
    totalAmount: customPackage.finalPrice,
    finalAmount: customPackage.finalPrice,
    paymentMethod: paymentMethod
  };

  // Status and payment status logic for booking
  if (paymentMethod === 'cash') {
    bookingData.bookingStatus = 'confirmed';
    bookingData.paymentStatus = 'cash_pending';
  } else {
    bookingData.bookingStatus = 'approved';
    bookingData.paymentStatus = 'unpaid';
  }

  const booking = await Booking.create(bookingData);

  customPackage.booking = booking._id;
  await customPackage.save();

  // Send appropriate email
  try {
    if (paymentMethod === 'cash') {
      await emailService.sendCashBookingConfirmationEmail(booking, customPackage.user);
    } else {
      await emailService.sendCustomPackageApprovalEmail(customPackage.user, customPackage, customPackage.finalPrice);
    }
  } catch (error) {
    console.log('Email notification failed:', error.message);
  }

  res.status(200).json({
    success: true,
    data: { customPackage, booking },
    message: paymentMethod === 'cash' 
      ? 'Custom package approved and cash booking confirmed'
      : 'Custom package approved successfully'
  });
});

// @desc    Reject custom package
// @route   PATCH /api/admin/custom-packages/:id/reject
// @access  Private/Admin
exports.rejectCustomPackage = catchAsync(async (req, res, next) => {
  const { rejectionReason } = req.body;
  
  const customPackage = await CustomPackage.findById(req.params.id)
    .populate('user');

  if (!customPackage) {
    return next(new AppError('Custom package request not found', 404));
  }

  if (!rejectionReason) {
    return next(new AppError('Please provide rejection reason', 400));
  }

  customPackage.status = 'rejected';
  customPackage.rejectionReason = rejectionReason;
  customPackage.adminNotes = rejectionReason;
  await customPackage.save();

  // Send rejection email
  try {
    await emailService.sendEmail({
      email: customPackage.user.email,
      subject: 'Update on Your Custom Package Request',
      html: `
        <h1>Custom Package Request Update</h1>
        <p>Dear ${customPackage.user.name},</p>
        <p>We have reviewed your custom package request. Unfortunately, we are unable to proceed with this request at this time.</p>
        <p><strong>Reason:</strong> ${rejectionReason}</p>
        <p>Please feel free to submit a new request with different specifications or contact us for assistance.</p>
        <br>
        <p>Best regards,</p>
        <p>K2Zen Adventure Team</p>
      `
    });
  } catch (error) {
    console.log('Email notification failed');
  }

  res.status(200).json({
    success: true,
    data: customPackage,
    message: 'Custom package rejected'
  });
});

// @desc    Bulk update custom packages status
// @route   POST /api/admin/custom-packages/bulk-update
// @access  Private/Admin
exports.bulkUpdate = catchAsync(async (req, res, next) => {
  const { packageIds, action, notes } = req.body;

  if (!packageIds || !packageIds.length) {
    return next(new AppError('Please select packages to update', 400));
  }

  let updateData = {};
  
  switch (action) {
    case 'approve':
      updateData.status = 'approved';
      break;
    case 'reject':
      updateData.status = 'rejected';
      updateData.rejectionReason = notes;
      break;
    case 'review':
      updateData.status = 'reviewing';
      break;
    default:
      return next(new AppError('Invalid action', 400));
  }

  const result = await CustomPackage.updateMany(
    { _id: { $in: packageIds } },
    { $set: updateData }
  );

  res.status(200).json({
    success: true,
    data: result,
    message: `Updated ${result.modifiedCount} packages successfully`
  });
});

// @desc    Get custom package statistics
// @route   GET /api/admin/custom-packages/stats
// @access  Private/Admin
exports.getCustomPackageStats = catchAsync(async (req, res, next) => {
  const stats = await CustomPackage.aggregate([
    {
      $facet: {
        byStatus: [
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
              totalEstimated: { $sum: '$estimatedPrice' },
              totalFinal: { $sum: '$finalPrice' }
            }
          }
        ],
        byDestination: [
          {
            $group: {
              _id: '$destination',
              count: { $sum: 1 },
              avgEstimated: { $avg: '$estimatedPrice' }
            }
          },
          { $sort: { count: -1 } },
          { $limit: 10 }
        ],
        byActivity: [
          { $unwind: '$activities' },
          {
            $group: {
              _id: '$activities',
              count: { $sum: 1 }
            }
          },
          { $sort: { count: -1 } }
        ],
        byAccommodation: [
          {
            $group: {
              _id: '$accommodation',
              count: { $sum: 1 }
            }
          }
        ],
        monthly: [
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' }
              },
              count: { $sum: 1 },
              totalEstimated: { $sum: '$estimatedPrice' }
            }
          },
          { $sort: { '_id.year': -1, '_id.month': -1 } },
          { $limit: 12 }
        ],
        conversionRate: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              approved: {
                $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
              },
              rejected: {
                $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
              },
              pending: {
                $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
              }
            }
          }
        ]
      }
    }
  ]);

  // Get popular combinations
  const popularCombinations = await CustomPackage.aggregate([
    {
      $match: { status: 'approved' }
    },
    {
      $group: {
        _id: {
          destination: '$destination',
          accommodation: '$accommodation',
          transport: '$transport'
        },
        count: { $sum: 1 },
        avgPrice: { $avg: '$finalPrice' }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);

  res.status(200).json({
    success: true,
    data: {
      ...stats[0],
      popularCombinations
    }
  });
});

// @desc    Export custom packages to CSV
// @route   GET /api/admin/custom-packages/export
// @access  Private/Admin
exports.exportPackages = catchAsync(async (req, res, next) => {
  const { status, startDate, endDate } = req.query;

  const query = {};
  if (status) query.status = status;
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const packages = await CustomPackage.find(query)
    .populate('user', 'name email phone')
    .sort('-createdAt');

  // Format data for CSV
  const csvData = packages.map(pkg => ({
    'Request ID': pkg._id,
    'User Name': pkg.user?.name,
    'User Email': pkg.user?.email,
    'Destination': pkg.destination,
    'Activities': pkg.activities?.join(', '),
    'Accommodation': pkg.accommodation,
    'Transport': pkg.transport,
    'Number of People': pkg.numberOfPeople,
    'Start Date': pkg.duration?.startDate?.toLocaleDateString(),
    'End Date': pkg.duration?.endDate?.toLocaleDateString(),
    'Estimated Price': pkg.estimatedPrice,
    'Final Price': pkg.finalPrice,
    'Status': pkg.status,
    'Created At': pkg.createdAt?.toLocaleDateString()
  }));

  res.status(200).json({
    success: true,
    data: csvData
  });
});

// @desc    Create custom package by admin
// @route   POST /api/admin/custom-packages
// @access  Private/Admin
exports.createCustomPackage = catchAsync(async (req, res, next) => {
  const { 
    user,
    destination,
    customLocation,
    activities,
    accommodation,
    transport,
    carType,
    duration,
    numberOfPeople,
    specialRequests,
    finalPrice
  } = req.body;

  if (!user) {
    return next(new AppError('Please specify a user for this custom package', 400));
  }

  const customPackage = await CustomPackage.create({
    user,
    destination,
    customLocation,
    activities,
    accommodation,
    transport,
    carType,
    duration,
    numberOfPeople,
    specialRequests,
    estimatedPrice: 0,
    finalPrice: finalPrice || 0,
    status: finalPrice ? 'reviewing' : 'pending'
  });

  res.status(201).json({
    success: true,
    data: customPackage,
    message: 'Custom package created successfully'
  });
});

// @desc    Get custom package options
// @route   GET /api/admin/custom-packages/options
// @access  Private/Admin
exports.getCustomPackageOptions = catchAsync(async (req, res, next) => {
  const options = {
    destinations: [
      { value: 'skardu', label: 'Skardu', basePrice: 15000 },
      { value: 'hunza', label: 'Hunza', basePrice: 12000 },
      { value: 'naran', label: 'Naran', basePrice: 8000 },
      { value: 'fairy_meadows', label: 'Fairy Meadows', basePrice: 20000 },
      { value: 'kashmir', label: 'Neelum Valley, Kashmir', basePrice: 18000 },
      { value: 'other', label: 'Other', basePrice: 10000 }
    ],
    activities: [
      { value: 'hiking', label: 'Hiking & Trekking', price: 2000 },
      { value: 'camping', label: 'Night Camping', price: 3000 },
      { value: 'jeep_safari', label: 'Jeep Safari', price: 5000 },
      { value: 'river_rafting', label: 'River Rafting', price: 4000 },
      { value: 'snow_trekking', label: 'Snow Trekking', price: 6000 },
      { value: 'sightseeing', label: 'Sightseeing', price: 1500 },
      { value: 'fishing', label: 'Trout Fishing', price: 2000 },
      { value: 'photography', label: 'Photography Tour', price: 1000 }
    ],
    accommodation: [
      { value: 'standard_hotel', label: 'Standard Hotel', price: 3000 },
      { value: 'deluxe_hotel', label: 'Deluxe Hotel', price: 6000 },
      { value: 'luxury_resort', label: 'Luxury Resort', price: 12000 },
      { value: 'camping', label: 'Personal Camping', price: 1500 },
      { value: 'budget_hotel', label: 'Budget Guesthouse', price: 2000 }
    ],
    carTypes: [
      { value: 'jeep', label: '4x4 Prado/Jeep', pricePerDay: 5000 },
      { value: 'sedan', label: 'Toyota Corolla/Sedan', pricePerDay: 3000 },
      { value: 'suv', label: 'Kia Sportage/SUV', pricePerDay: 4000 },
      { value: 'minibus', label: 'Hiace/Minibus', pricePerDay: 7000 },
      { value: 'coaster', label: 'Saloon Coaster', pricePerDay: 10000 },
      { value: 'luxury_suv', label: 'V8/Luxury SUV', pricePerDay: 15000 }
    ]
  };

  res.status(200).json({
    success: true,
    data: options
  });
});