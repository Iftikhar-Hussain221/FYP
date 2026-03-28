import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Dashboard
import AdminDashboard from '../pages/admin/Dashboard';

// Packages
import Packages from '../pages/admin/Packages/Packages';
import AddPackage from '../pages/admin/Packages/AddPackage';
import EditPackage from '../pages/admin/Packages/EditPackage';
import PackageDetails from '../pages/admin/Packages/PackageDetails';
import Categories from '../pages/admin/Packages/Categories';
import Destinations from '../pages/admin/Packages/Destinations';

// Custom Packages
import CustomPackages from '../pages/admin/CustomPackages/CustomPackages';
import AddCustomPackage from '../pages/admin/CustomPackages/AddCustomPackage';
import CustomPackageDetails from '../pages/admin/CustomPackages/CustomPackageDetails';
import SetPrice from '../pages/admin/CustomPackages/SetPrice';

// Bookings
import Bookings from '../pages/admin/Bookings/Bookings';
import BookingDetails from '../pages/admin/Bookings/BookingDetails';
import UpdateStatus from '../pages/admin/Bookings/UpdateStatus';

// Hotels
import Hotels from '../pages/admin/Hotels/Hotels';
import AddHotel from '../pages/admin/Hotels/AddHotel';
import EditHotel from '../pages/admin/Hotels/EditHotel';
import HotelDetails from '../pages/admin/Hotels/HotelDetails';

// Cars
import Cars from '../pages/admin/Cars/Cars';
import AddCar from '../pages/admin/Cars/AddCar';
import EditCar from '../pages/admin/Cars/EditCar';
import CarDetails from '../pages/admin/Cars/CarDetails';

// Partners
import Partners from '../pages/admin/Partners/Partners';
import PartnerDetails from '../pages/admin/Partners/PartnerDetails';
import CreateHotelPartner from '../pages/admin/Partners/CreateHotelPartner';
import CreateCarPartner from '../pages/admin/Partners/CreateCarPartner';
import EditPartner from '../pages/admin/Partners/EditPartner';

// Users
import Users from '../pages/admin/Users/Users';
import UserDetails from '../pages/admin/Users/UserDetails';
import AddUser from '../pages/admin/Users/AddUser';
import EditUser from '../pages/admin/Users/EditUser';

// Reviews
import Reviews from '../pages/admin/Reviews/Reviews';
import ReviewDetails from '../pages/admin/Reviews/ReviewDetails';

// Contacts
import Contacts from '../pages/admin/Contacts/Contacts';
import ContactDetails from '../pages/admin/Contacts/ContactDetails';

// Settings
import Settings from '../pages/admin/Settings/Settings';
import SystemSettings from '../pages/admin/Settings/SystemSettings';

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Dashboard */}
      <Route index element={<AdminDashboard />} />
      <Route path="dashboard" element={<AdminDashboard />} />

      {/* Packages */}
      <Route path="packages">
        <Route index element={<Packages />} />
        <Route path="add" element={<AddPackage />} />
        <Route path="edit/:id" element={<EditPackage />} />
        <Route path=":id" element={<PackageDetails />} />
      </Route>

      <Route path="categories" element={<Categories />} />
      <Route path="destinations" element={<Destinations />} />

      {/* Custom Packages */}
      <Route path="custom-packages">
        <Route index element={<CustomPackages />} />
        <Route path="add" element={<AddCustomPackage />} />
        <Route path=":id" element={<CustomPackageDetails />} />
        <Route path=":id/set-price" element={<SetPrice />} />
      </Route>

      {/* Bookings */}
      <Route path="bookings">
        <Route index element={<Bookings />} />
        <Route path="package" element={<Bookings type="package" />} />
        <Route path="custom" element={<Bookings type="custom_package" />} />
        <Route path="car" element={<Bookings type="car" />} />
        <Route path="hotel" element={<Bookings type="hotel" />} />
        <Route path=":id" element={<BookingDetails />} />
        <Route path=":id/update-status" element={<UpdateStatus />} />
      </Route>

      {/* Hotels */}
      <Route path="hotels">
        <Route index element={<Hotels />} />
        <Route path="add" element={<AddHotel />} />
        <Route path="edit/:id" element={<EditHotel />} />
        <Route path=":id" element={<HotelDetails />} />
      </Route>

      {/* Cars */}
      <Route path="cars">
        <Route index element={<Cars />} />
        <Route path="add" element={<AddCar />} />
        <Route path="edit/:id" element={<EditCar />} />
        <Route path=":id" element={<CarDetails />} />
      </Route>

      {/* Partners */}
      <Route path="partners">
        <Route index element={<Partners />} />
        <Route path="create/hotel" element={<CreateHotelPartner />} />
        <Route path="create/car" element={<CreateCarPartner />} />
        <Route path="edit/:id" element={<EditPartner />} />
        <Route path=":id" element={<PartnerDetails />} />
      </Route>

      {/* Users */}
      <Route path="users">
        <Route index element={<Users />} />
        <Route path="add" element={<AddUser />} />
        <Route path="edit/:id" element={<EditUser />} />
        <Route path=":id" element={<UserDetails />} />
      </Route>

      {/* Reviews */}
      <Route path="reviews">
        <Route index element={<Reviews />} />
        <Route path=":id" element={<ReviewDetails />} />
      </Route>

      {/* Contacts */}
      <Route path="contacts">
        <Route index element={<Contacts />} />
        <Route path=":id" element={<ContactDetails />} />
      </Route>

      {/* Settings */}
      <Route path="settings">
        <Route index element={<Settings />} />
        <Route path="system" element={<SystemSettings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
};

export default AdminRoutes;