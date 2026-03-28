const Booking = require('../../models/Booking');
const Package = require('../../models/Package');
const User = require('../../models/User');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res, next) => {
    try {
        const totalPackages = await Package.countDocuments();
        const activePackages = await Package.countDocuments({ isActive: true });

        const totalBookings = await Booking.countDocuments();
        const pendingBookings = await Booking.countDocuments({ bookingStatus: 'pending' });
        const confirmedBookings = await Booking.countDocuments({ bookingStatus: 'confirmed' });
        const cancelledBookings = await Booking.countDocuments({ bookingStatus: 'cancelled' });
        const completedBookings = await Booking.countDocuments({ bookingStatus: 'completed' });

        const totalUsers = await User.countDocuments({ role: 'user' });

        // Calculate total revenue
        const revenueStats = await Booking.aggregate([
            { $match: { paymentStatus: { $in: ['paid', 'cash_received'] } } },
            { $group: { _id: null, total: { $sum: '$finalAmount' } } }
        ]);
        const totalRevenue = revenueStats.length > 0 ? revenueStats[0].total : 0;

        // New users today
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const newUsersToday = await User.countDocuments({
            role: 'user',
            createdAt: { $gte: startOfToday }
        });

        res.status(200).json({
            success: true,
            data: {
                totalPackages,
                activePackages,
                totalBookings,
                pendingBookings,
                confirmedBookings,
                cancelledBookings,
                completedBookings,
                totalUsers,
                totalRevenue,
                newUsersToday,
                monthlyRevenue: totalRevenue * 0.1 // Placeholder for now
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
