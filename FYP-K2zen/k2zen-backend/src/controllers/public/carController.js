const Car = require('../../models/Car');
const catchAsync = require('../../utils/catchAsync');

// @desc    Get all cars with filtering
// @route   GET /api/public/cars
// @access  Public
exports.getCars = catchAsync(async (req, res, next) => {
    const { category, brand, fuelType, transmission, minPrice, maxPrice, sort, city, search, page = 1, limit = 12 } = req.query;
    
    // Build query
    const query = { isActive: true };
    
    if (category && category !== 'All') {
        query.category = category.toLowerCase();
    }
    
    if (brand || search) {
        const searchTerm = brand || search;
        query.$or = [
            { model: { $regex: searchTerm, $options: 'i' } },
            { make: { $regex: searchTerm, $options: 'i' } }
        ];
    }

    if (city) {
        query['location.city'] = { $regex: city, $options: 'i' };
    }
    
    if (fuelType) {
        query.fuelType = fuelType;
    }
    
    if (transmission) {
        query.transmission = transmission;
    }
    
    if (minPrice || maxPrice) {
        query.pricePerDay = {};
        if (minPrice) query.pricePerDay.$gte = Number(minPrice);
        if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }
    
    // Sorting
    let sortBy = { createdAt: -1 };
    if (sort === 'priceLow') sortBy = { pricePerDay: 1 };
    if (sort === 'priceHigh') sortBy = { pricePerDay: -1 };
    if (sort === 'popular') sortBy = { bookingCount: -1 };
    
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Car.countDocuments(query);
    const cars = await Car.find(query)
        .sort(sortBy)
        .skip(skip)
        .limit(Number(limit));
    
    res.status(200).json({
        success: true,
        count: cars.length,
        total,
        totalPages: Math.ceil(total / Number(limit)),
        currentPage: Number(page),
        data: cars
    });
});

// @desc    Get single car details
// @route   GET /api/public/cars/:id
// @access  Public
exports.getCar = catchAsync(async (req, res, next) => {
    const car = await Car.findOne({ _id: req.params.id, isActive: true });
    
    if (!car) {
        return res.status(404).json({
            success: false,
            message: 'Car not found'
        });
    }
    
    res.status(200).json({
        success: true,
        data: car
    });
});

// @desc    Get top rated/featured cars
// @route   GET /api/public/cars/featured
// @access  Public
exports.getFeaturedCars = catchAsync(async (req, res, next) => {
    const limit = Number(req.query.limit) || 3;

    // Get active cars
    const cars = await Car.find({ isActive: true })
        .limit(limit)
        .sort({ bookingCount: -1 });

    res.status(200).json({
        success: true,
        count: cars.length,
        data: cars
    });
});
