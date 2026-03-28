import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Hotel Partner
import HotelDashboard from '../pages/partner/HotelPartner/Dashboard';
import MyHotel from '../pages/partner/HotelPartner/MyHotel';
import Rooms from '../pages/partner/HotelPartner/Rooms';
import HotelBookings from '../pages/partner/HotelPartner/Bookings';
import HotelBookingDetails from '../pages/partner/HotelPartner/BookingDetails';
import HotelEarnings from '../pages/partner/HotelPartner/Earnings';

// Car Partner
import CarDashboard from '../pages/partner/CarPartner/Dashboard';
import MyCars from '../pages/partner/CarPartner/MyCars';

import EditCar from '../pages/partner/CarPartner/EditCar';
import CarDetails from '../pages/partner/CarPartner/CarDetails';
import Availability from '../pages/partner/CarPartner/Availability';
import CarBookings from '../pages/partner/CarPartner/Bookings';
import CarBookingDetails from '../pages/partner/CarPartner/BookingDetails';
import CarEarnings from '../pages/partner/CarPartner/Earnings';

const PartnerRoutes = () => {
  const { user } = useAuth();
  const isHotelPartner = user?.role === 'hotel_partner';
  const isCarPartner = user?.role === 'car_partner';

  return (
    <Routes>
      {/* Hotel Partner Routes */}
      {isHotelPartner && (
        <>
          <Route path="hotel" element={<HotelDashboard />} />
          <Route path="hotel/dashboard" element={<HotelDashboard />} />
          <Route path="hotel/my-hotel" element={<MyHotel />} />
          <Route path="hotel/rooms" element={<Rooms />} />
          <Route path="hotel/bookings" element={<HotelBookings />} />
          <Route path="hotel/bookings/:id" element={<HotelBookingDetails />} />
          <Route path="hotel/earnings" element={<HotelEarnings />} />
          <Route path="hotel/*" element={<Navigate to="/partner/hotel" replace />} />
        </>
      )}

      {/* Car Partner Routes */}
      {isCarPartner && (
        <>
          <Route path="car" element={<CarDashboard />} />
          <Route path="car/dashboard" element={<CarDashboard />} />
          <Route path="car/my-cars" element={<MyCars />} />
          <Route path="car/edit/:id" element={<EditCar />} />
          <Route path="car/availability" element={<Availability />} />
          <Route path="car/bookings" element={<CarBookings />} />
          <Route path="car/bookings/:id" element={<CarBookingDetails />} />
          <Route path="car/earnings" element={<CarEarnings />} />
          <Route path="car/:id" element={<CarDetails />} />
          <Route path="car/*" element={<Navigate to="/partner/car" replace />} />
        </>
      )}

      {/* Fallback */}
      <Route 
        path="*" 
        element={
          (!isHotelPartner && !isCarPartner) 
            ? <Navigate to="/login" replace /> 
            : <Navigate to={`/partner/${isHotelPartner ? 'hotel' : 'car'}`} replace />
        } 
      />
    </Routes>
  );
};

export default PartnerRoutes;