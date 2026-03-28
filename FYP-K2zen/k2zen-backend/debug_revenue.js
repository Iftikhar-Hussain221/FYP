const mongoose = require('mongoose');
const Booking = require('./src/models/Booking');
const dotenv = require('dotenv');

dotenv.config();

async function debugRevenue() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const totalBookings = await Booking.countDocuments();
        console.log('Total Bookings:', totalBookings);

        const allBookings = await Booking.find({}, 'bookingId bookingStatus paymentStatus finalAmount paymentMethod');
        console.log('Booking Details:');
        console.table(allBookings.map(b => ({
            ID: b.bookingId,
            Status: b.bookingStatus,
            Payment: b.paymentStatus,
            Amount: b.finalAmount,
            Method: b.paymentMethod
        })));

        const revenueStats = await Booking.aggregate([
            { $group: { _id: '$paymentStatus', total: { $sum: '$finalAmount' }, count: { $sum: 1 } } }
        ]);
        console.log('Revenue by Payment Status:');
        console.table(revenueStats);

        process.exit(0);
    } catch (error) {
        console.error('Debug failed:', error);
        process.exit(1);
    }
}

debugRevenue();
