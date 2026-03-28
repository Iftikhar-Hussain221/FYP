// Export all services
export { default as api, apiService } from './api';
export { default as authService } from './auth';
export { default as packageService } from './packages';
export { default as bookingService } from './bookings';
export { default as hotelService } from './hotels';
export { default as carService } from './cars';
export { default as partnerService } from './partners';
export { default as userService } from './users';
export { default as reviewService } from './reviews';
export { default as contactService } from './contacts';
export { default as settingsService } from './settings';
export { default as customPackageService } from './customPackages';
export { default as dashboardService } from './dashboard';

// Export service types
export * from './types';

// Create a unified service object
const services = {
  api: apiService,
  auth: authService,
  packages: packageService,
  bookings: bookingService,
  hotels: hotelService,
  cars: carService,
  partners: partnerService,
  users: userService,
  reviews: reviewService,
  contacts: contactService,
  settings: settingsService,
  customPackages: customPackageService,
  dashboard: dashboardService,
};

export default services;