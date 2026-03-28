const Hotel = require('../../models/Hotel');
const catchAsync = require('../../utils/catchAsync');

// @desc    Get all active hotels with filters
// @route   GET /api/public/hotels
// @access  Public
exports.getAllHotels = catchAsync(async (req, res, next) => {
    const { city, minPrice, maxPrice, rating, amenities, page = 1, limit = 12 } = req.query;

    const query = { isActive: true };

    // City filter (case-insensitive)
    if (city) {
        query['location.city'] = { $regex: city, $options: 'i' };
    }

    // Rating filter
    if (rating) {
        query.starRating = { $gte: Number(rating) };
    }

    // Amenities filter
    if (amenities) {
        const list = amenities.split(',').map(a => a.trim());
        query.amenities = { $in: list };
    }

    // Price filter based on minimum room price
    if (minPrice || maxPrice) {
        const priceFilter = {};
        if (minPrice) priceFilter.$gte = Number(minPrice);
        if (maxPrice) priceFilter.$lte = Number(maxPrice);
        query['rooms.pricePerNight'] = priceFilter;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Hotel.countDocuments(query);
    const hotels = await Hotel.find(query)
        .skip(skip)
        .limit(Number(limit))
        .sort({ rating: -1, bookingCount: -1, createdAt: -1 });

    res.status(200).json({
        success: true,
        count: hotels.length,
        total,
        totalPages: Math.ceil(total / Number(limit)),
        currentPage: Number(page),
        data: hotels
    });
});

// @desc    Get single hotel by ID
// @route   GET /api/public/hotels/:id
// @access  Public
exports.getHotelById = catchAsync(async (req, res, next) => {
    const hotel = await Hotel.findOne({ _id: req.params.id, isActive: true });

    if (!hotel) {
        return res.status(404).json({ success: false, message: 'Hotel not found' });
    }

    res.status(200).json({ success: true, data: hotel });
});

// @desc    Get top rated/featured hotels
// @route   GET /api/public/hotels/featured
// @access  Public
exports.getFeaturedHotels = catchAsync(async (req, res, next) => {
    const limit = Number(req.query.limit) || 3;

    const hotels = await Hotel.find({ isActive: true })
        .limit(limit)
        .sort({ rating: -1, bookingCount: -1 });

    res.status(200).json({
        success: true,
        count: hotels.length,
        data: hotels
    });
});
