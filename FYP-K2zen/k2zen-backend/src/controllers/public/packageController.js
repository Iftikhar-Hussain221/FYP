const Package = require('../../models/Package');
const Destination = require('../../models/Destination');
const Category = require('../../models/Category');
const catchAsync = require('../../utils/catchAsync');

// @desc    Get unique destinations
// @route   GET /api/public/packages/destinations
// @access  Public
exports.getUniqueDestinations = catchAsync(async (req, res, next) => {
    // Extract unique location names from all active packages
    const packages = await Package.find({ isActive: true }).select('locations');

    const destinations = new Set();
    packages.forEach(pkg => {
        pkg.locations.forEach(loc => {
            if (loc.name) destinations.add(loc.name);
        });
    });

    const uniqueDestinations = Array.from(destinations).map(name => ({
        name,
        image: null, // We could store a representative image for each destination later
        description: `Explore the beauty of ${name}`
    }));

    res.status(200).json({
        success: true,
        data: uniqueDestinations
    });
});

// @desc    Get all active packages with filters
// @route   GET /api/public/packages
// @access  Public
exports.getPublicPackages = catchAsync(async (req, res, next) => {
    const { destination, minPrice, maxPrice, duration, activity, rating } = req.query;

    const query = { isActive: true };

    if (destination) {
        // 1. Find destinations matching the name to handle packages stored with IDs
        const matchingDests = await Destination.find({
            name: { $regex: destination, $options: 'i' }
        }).select('_id name');
        
        const destIds = matchingDests.map(d => d._id);

        // 2. Build a flexible OR query to find matches anywhere relevant
        query.$or = [
            { destination: { $in: destIds } }, // Matches if stored as Destination ID
            { destination: { $regex: destination, $options: 'i' } }, // Matches if stored as string name
            { 'locations.name': { $regex: destination, $options: 'i' } }, // Matches in itinerary locations
            { title: { $regex: destination, $options: 'i' } } // Matches in package title
        ];
    }

    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (duration) {
        query.duration = Number(duration);
    }

    if (activity) {
        query.activities = activity;
    }

    if (rating) {
        query.rating = { $gte: Number(rating) };
    }

    const packages = await Package.find(query).sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: packages.length,
        data: packages
    });
});
// @desc    Get featured packages
// @route   GET /api/public/packages/featured
// @access  Public
exports.getFeaturedPackages = catchAsync(async (req, res, next) => {
    const limit = Number(req.query.limit) || 4;

    // First try to find packages explicitly marked as isFeatured
    let packages = await Package.find({ isActive: true, isFeatured: true })
        .limit(limit)
        .sort({ rating: -1 });

    // If not enough featured packages, fill with top rated ones
    if (packages.length < limit) {
        const remaining = limit - packages.length;
        const additionalPackages = await Package.find({
            isActive: true,
            isFeatured: false,
            _id: { $nin: packages.map(p => p._id) }
        })
            .limit(remaining)
            .sort({ rating: -1, bookingCount: -1 });

        packages = [...packages, ...additionalPackages];
    }

    res.status(200).json({
        success: true,
        count: packages.length,
        data: packages
    });
});

// @desc    Get all destinations from Destination model
// @route   GET /api/public/packages/all-destinations
// @access  Public
exports.getAllDestinations = catchAsync(async (req, res, next) => {
    const destinations = await Destination.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({
        success: true,
        data: destinations
    });
});
// @desc    Get all categories from Category model
// @route   GET /api/public/packages/all-categories
// @access  Public
exports.getAllCategories = catchAsync(async (req, res, next) => {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({
        success: true,
        data: categories
    });
});

// @desc    Get single package by ID
// @route   GET /api/public/packages/:id
// @access  Public
exports.getPackageById = catchAsync(async (req, res, next) => {
    const pkg = await Package.findById(req.params.id);

    if (!pkg) {
        return res.status(404).json({
            success: false,
            message: 'Package not found'
        });
    }

    res.status(200).json({
        success: true,
        data: pkg
    });
});
