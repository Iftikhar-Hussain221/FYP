const mongoose = require('mongoose');
require('dotenv').config();
const Destination = require('./src/models/Destination');

async function checkDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/k2zen');
        console.log('Connected to DB');
        const count = await Destination.countDocuments();
        console.log('Total destinations:', count);
        const activeCount = await Destination.countDocuments({ isActive: true });
        console.log('Active destinations:', activeCount);
        const destinations = await Destination.find({ isActive: true }).select('name');
        console.log('Destination names:', destinations.map(d => d.name));
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

checkDB();
