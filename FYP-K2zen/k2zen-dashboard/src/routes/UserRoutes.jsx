import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import UserDashboard from '../pages/user/Dashboard';
import MyBookings from '../pages/user/MyBookings';
import BookingDetails from '../pages/user/BookingDetails';
import CustomPackage from '../pages/user/CustomPackage';
import Profile from '../pages/user/Profile';
import Wishlist from '../pages/user/Wishlist';
import MyReviews from '../pages/user/MyReviews';

const UserRoutes = () => {
  return (
    <Routes>
      {/* Dashboard */}
      <Route index element={<UserDashboard />} />
      <Route path="dashboard" element={<UserDashboard />} />

      {/* Bookings */}
      <Route path="bookings">
        <Route index element={<MyBookings />} />
        <Route path=":id" element={<BookingDetails />} />
      </Route>

      {/* Custom Package */}
      <Route path="custom-package" element={<CustomPackage />} />

      {/* Reviews */}
      <Route path="my-reviews" element={<MyReviews />} />

      {/* Profile */}
      <Route path="profile" element={<Profile />} />

      {/* Wishlist */}
      <Route path="wishlist" element={<Wishlist />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/user" replace />} />
    </Routes>
  );
};

export default UserRoutes;