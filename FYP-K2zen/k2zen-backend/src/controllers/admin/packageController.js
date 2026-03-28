const Package = require('../../models/Package');
const AppError = require('../../utils/AppError');
const catchAsync = require('../../utils/catchAsync');

// @desc    Get all packages
// @route   GET /api/admin/packages
// @access  Private/Admin
exports.getAllPackages = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const query = {};

  // Filter by status
  if (req.query.isActive !== undefined) {
    query.isActive = req.query.isActive === 'true';
  }

  // Search by title
  if (req.query.search) {
    query.title = { $regex: req.query.search, $options: 'i' };
  }

  // Filter by category
  if (req.query.category) {
    query.category = req.query.category;
  }

  // Filter by destination
  if (req.query.destination) {
    query.destination = req.query.destination;
  }

  const packages = await Package.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Package.countDocuments(query);

  res.status(200).json({
    success: true,
    count: packages.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: packages
  });
});

// @desc    Get single package
// @route   GET /api/admin/packages/:id
// @access  Private/Admin
exports.getPackage = catchAsync(async (req, res, next) => {
  const package = await Package.findById(req.params.id);

  if (!package) {
    return next(new AppError('Package not found', 404));
  }

  res.status(200).json({
    success: true,
    data: package
  });
});

// @desc    Create package
// @route   POST /api/admin/packages
// @access  Private/Admin
exports.createPackage = catchAsync(async (req, res, next) => {
  const packageData = { ...req.body };

  // Parse JSON strings if they come from FormData
  if (typeof packageData.locations === 'string') packageData.locations = JSON.parse(packageData.locations);
  if (typeof packageData.itinerary === 'string') packageData.itinerary = JSON.parse(packageData.itinerary);
  if (typeof packageData.inclusions === 'string') packageData.inclusions = JSON.parse(packageData.inclusions);
  if (typeof packageData.exclusions === 'string') packageData.exclusions = JSON.parse(packageData.exclusions);
  if (typeof packageData.activities === 'string') packageData.activities = JSON.parse(packageData.activities);

  // Handle images if uploaded
  if (req.files) {
    if (req.files.featuredImage && req.files.featuredImage.length > 0) {
      packageData.featuredImage = {
        url: `/uploads/packages/${req.files.featuredImage[0].filename}`
      };
    }

    if (req.files.galleryImages && req.files.galleryImages.length > 0) {
      packageData.images = req.files.galleryImages.map(file => ({
        url: `/uploads/packages/${file.filename}`
      }));
    }
  }

  const package = await Package.create(packageData);

  res.status(201).json({
    success: true,
    data: package
  });
});

// @desc    Update package
// @route   PUT /api/admin/packages/:id
// @access  Private/Admin
exports.updatePackage = catchAsync(async (req, res, next) => {
  const packageData = { ...req.body };

  // Parse JSON strings if they come from FormData
  if (typeof packageData.locations === 'string') packageData.locations = JSON.parse(packageData.locations);
  if (typeof packageData.itinerary === 'string') packageData.itinerary = JSON.parse(packageData.itinerary);
  if (typeof packageData.inclusions === 'string') packageData.inclusions = JSON.parse(packageData.inclusions);
  if (typeof packageData.exclusions === 'string') packageData.exclusions = JSON.parse(packageData.exclusions);
  if (typeof packageData.activities === 'string') packageData.activities = JSON.parse(packageData.activities);

  // Handle images if uploaded
  if (req.files) {
    if (req.files.featuredImage && req.files.featuredImage.length > 0) {
      packageData.featuredImage = {
        url: `/uploads/packages/${req.files.featuredImage[0].filename}`
      };
    }

    // Merge existing images with new ones
    let existingImages = [];
    if (packageData.images) {
      existingImages = typeof packageData.images === 'string' 
        ? JSON.parse(packageData.images) 
        : packageData.images;
    }

    const newImages = req.files.galleryImages?.length > 0 
      ? req.files.galleryImages.map(file => ({
          url: `/uploads/packages/${file.filename}`
        }))
      : [];
      
    if (newImages.length > 0 || req.body.images) {
      packageData.images = [...existingImages, ...newImages];
    }
  } else if (packageData.images) {
    // If no new files, but images were provided in body (maybe some were deleted)
    packageData.images = typeof packageData.images === 'string' 
      ? JSON.parse(packageData.images) 
      : packageData.images;
  }

  const package = await Package.findByIdAndUpdate(
    req.params.id,
    packageData,
    {
      new: true,
      runValidators: true
    }
  );

  if (!package) {
    return next(new AppError('Package not found', 404));
  }

  res.status(200).json({
    success: true,
    data: package
  });
});

// @desc    Delete package
// @route   DELETE /api/admin/packages/:id
// @access  Private/Admin
exports.deletePackage = catchAsync(async (req, res, next) => {
  const package = await Package.findById(req.params.id);

  if (!package) {
    return next(new AppError('Package not found', 404));
  }

  await package.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Package deleted successfully'
  });
});

// @desc    Toggle package status
// @route   PATCH /api/admin/packages/:id/toggle-status
// @access  Private/Admin
exports.togglePackageStatus = catchAsync(async (req, res, next) => {
  const package = await Package.findById(req.params.id);

  if (!package) {
    return next(new AppError('Package not found', 404));
  }

  package.isActive = !package.isActive;
  await package.save();

  res.status(200).json({
    success: true,
    data: package
  });
});

// @desc    Upload package images
// @route   POST /api/admin/packages/:id/images
// @access  Private/Admin
exports.uploadImages = catchAsync(async (req, res, next) => {
  const package = await Package.findById(req.params.id);

  if (!package) {
    return next(new AppError('Package not found', 404));
  }

  // Handle image upload logic here
  // This would integrate with your upload middleware
  if (req.files && req.files.length > 0) {
    const imageUrls = req.files.map(file => file.path);
    package.images = [...(package.images || []), ...imageUrls];
    await package.save();
  }

  res.status(200).json({
    success: true,
    message: 'Images uploaded successfully',
    data: package.images
  });
});

// @desc    Delete package image
// @route   DELETE /api/admin/packages/:id/images/:imageId
// @access  Private/Admin
exports.deleteImage = catchAsync(async (req, res, next) => {
  const package = await Package.findById(req.params.id);

  if (!package) {
    return next(new AppError('Package not found', 404));
  }

  // Remove the image from the images array
  // Assuming you have an images array and imageId is the index or actual image URL
  const imageId = req.params.imageId;

  if (package.images && package.images.length > 0) {
    package.images = package.images.filter((img, index) => index.toString() !== imageId);
    await package.save();
  }

  res.status(200).json({
    success: true,
    message: 'Image deleted successfully'
  });
});

// @desc    Update package capacity
// @route   PATCH /api/admin/packages/:id/capacity
// @access  Private/Admin
exports.updateCapacity = catchAsync(async (req, res, next) => {
  const { capacity } = req.body;

  if (!capacity || capacity < 1) {
    return next(new AppError('Please provide a valid capacity', 400));
  }

  const package = await Package.findByIdAndUpdate(
    req.params.id,
    { capacity },
    {
      new: true,
      runValidators: true
    }
  );

  if (!package) {
    return next(new AppError('Package not found', 404));
  }

  res.status(200).json({
    success: true,
    data: package
  });
});

// @desc    Get package statistics
// @route   GET /api/admin/packages/stats/overview
// @access  Private/Admin
exports.getPackageStats = catchAsync(async (req, res, next) => {
  const stats = await Package.aggregate([
    {
      $group: {
        _id: null,
        totalPackages: { $sum: 1 },
        activePackages: {
          $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
        },
        inactivePackages: {
          $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] }
        },
        averagePrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: stats[0] || {
      totalPackages: 0,
      activePackages: 0,
      inactivePackages: 0,
      averagePrice: 0,
      minPrice: 0,
      maxPrice: 0
    }
  });
});

// @desc    Get package bookings
// @route   GET /api/admin/packages/:id/bookings
// @access  Private/Admin
exports.getPackageBookings = catchAsync(async (req, res, next) => {
  const package = await Package.findById(req.params.id);

  if (!package) {
    return next(new AppError('Package not found', 404));
  }

  // You'll need to import your Booking model at the top
  // const Booking = require('../../models/Booking');

  // const bookings = await Booking.find({ package: req.params.id })
  //   .populate('user', 'name email')
  //   .sort({ createdAt: -1 });

  // For now, return a placeholder
  res.status(200).json({
    success: true,
    message: 'Package bookings fetched successfully',
    data: [] // Replace with actual bookings when Booking model is available
  });
});