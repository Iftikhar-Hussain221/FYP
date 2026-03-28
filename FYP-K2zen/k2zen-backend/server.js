const express = require('express');
const mongoose = require('mongoose');
const Destination = require('./src/models/Destination');
const Category = require('./src/models/Category');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const authRoutes = require('./src/routes/authRoutes');

const adminDashboardRoutes = require('./src/routes/admin/dashboardRoutes');
const adminPackageRoutes = require('./src/routes/admin/packageRoutes');
const adminCustomPackageRoutes = require('./src/routes/admin/customPackageRoutes');
const adminBookingRoutes = require('./src/routes/admin/bookingRoutes');
const adminHotelRoutes = require('./src/routes/admin/hotelRoutes');
const adminCarRoutes = require('./src/routes/admin/carRoutes');
const adminPartnerRoutes = require('./src/routes/admin/partnerRoutes');
const adminUserRoutes = require('./src/routes/admin/userRoutes');
const adminReviewRoutes = require('./src/routes/admin/reviewRoutes');
const adminContactRoutes = require('./src/routes/admin/contactRoutes');
const adminSettingRoutes = require('./src/routes/admin/settingRoutes');
const adminCategoryRoutes = require('./src/routes/admin/categoryRoutes');
const adminDestinationRoutes = require('./src/routes/admin/destinationRoutes');
const publicPackageRoutes = require('./src/routes/public/packageRoutes');
const publicContactRoutes = require('./src/routes/public/contactRoutes');
const publicHotelRoutes = require('./src/routes/public/hotelRoutes');
const publicCarRoutes = require('./src/routes/public/carRoutes');
const publicReviewRoutes = require('./src/routes/public/reviewRoutes');

// Partner routes
const partnerHotelRoutes = require('./src/routes/partner/hotelRoutes');
const partnerRegistrationRoutes = require('./src/routes/admin/partnerRegistrationRoutes');

const partnerCarRoutes = require('./src/routes/partner/carRoutes');
const carPartnerRoutes = require('./src/routes/admin/carPartnerRoutes');


// User routes
const userBookingRoutes = require('./src/routes/user/bookingRoutes');
const userCustomPackageRoutes = require('./src/routes/user/customPackageRoutes');
const userProfileRoutes = require('./src/routes/user/profileRoutes');
const userReviewRoutes = require('./src/routes/user/reviewRoutes');

// Import middleware
const { protect } = require('./src/middleware/auth');
const { authorize } = require('./src/middleware/roleCheck');
const errorHandler = require('./src/middleware/errorHandler');

// Import database connection
const connectDB = require('./src/config/database');

const app = express();

// Connect to database
connectDB();

// CORS
app.use(cors({
  origin: true, // Reflect any origin in development
  credentials: true
}));

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
}));

// DIRECT ROUTE for Destinations (to fix 404)
app.get('/api/packages/all-destinations', async (req, res) => {
  try {
    const destinations = await Destination.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({ success: true, version: "V2_DIRECT", data: destinations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/packages/all-categories', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({ success: true, version: "V2_DIRECT", data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'development' ? 5000 : 1000, // limit each IP to 1000 requests per windowMs (5000 in dev)
});
app.use('/api', limiter);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Static files
app.use('/uploads', express.static('uploads'));

// 1. Public routes (Priority)
app.use('/api/packages', publicPackageRoutes);
app.use('/api/contacts', publicContactRoutes);
app.use('/api/public/hotels', publicHotelRoutes);
app.use('/api/public/cars', publicCarRoutes);
app.use('/api/public/reviews', publicReviewRoutes);

// 2. Auth routes
app.use('/api/auth', authRoutes);

// 3. Admin routes
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin/packages', adminPackageRoutes);
app.use('/api/admin/custom-packages', adminCustomPackageRoutes);
app.use('/api/admin/bookings', adminBookingRoutes);
app.use('/api/admin/hotels', adminHotelRoutes);
app.use('/api/admin/cars', adminCarRoutes);
app.use('/api/admin/partners', adminPartnerRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use('/api/admin/contacts', adminContactRoutes);
app.use('/api/admin/settings', adminSettingRoutes);
app.use('/api/admin/categories', adminCategoryRoutes);
app.use('/api/admin/destinations', adminDestinationRoutes);
// Partner routes
app.use('/api/partner/hotels', partnerHotelRoutes);
app.use('/api/admin/partners', partnerRegistrationRoutes);

app.use('/api/partner/cars', partnerCarRoutes);
app.use('/api/admin/partners/car', carPartnerRoutes);


// User routes
app.use('/api/user/bookings', userBookingRoutes);
app.use('/api/user/custom-packages', userCustomPackageRoutes);
app.use('/api/user/profile', userProfileRoutes);
app.use('/api/user/reviews', userReviewRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
console.log('Backend routes reloaded...');
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);

  // Debug registered routes
  console.log('\n=== REGISTERED ROUTES START ===');
  app._router.stack.forEach(r => {
    if (r.route) {
      const path = r.route.path;
      const methods = Object.keys(r.route.methods).join(',').toUpperCase();
      console.log(`[ROUTE] ${methods} ${path}`);
    } else if (r.name === 'router') {
      const base = r.regexp.toString()
        .replace('/^\\', '')
        .replace('\\/?(?=\\/|$)/i', '')
        .replace(/\\\//g, '/');
      r.handle.stack.forEach(s => {
        if (s.route) {
          const path = s.route.path;
          const methods = Object.keys(s.route.methods).join(',').toUpperCase();
          console.log(`[ROUTE] ${methods} ${base}${path}`);
        }
      });
    }
  });
  console.log('=== REGISTERED ROUTES END ===\n');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});