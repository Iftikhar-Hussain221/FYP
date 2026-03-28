import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import PackageListing from './pages/PackageListing';
import PackageDetails from './pages/PackageDetails';
import Booking from './pages/Booking';
import HotelListing from './pages/hotels/HotelListing';
import HotelDetails from './pages/hotels/HotelDetails';
import CarListing from './pages/cars/CarListing';
import CarDetails from './pages/cars/CarDetails';
import Gallery from './pages/gallery/Gallery';
import CustomPackage from './pages/CustomPackage';
import Contact from './pages/Contact';
import About from './pages/About';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading, isInitialized } = useAuth();
  const location = useLocation();

  if (!isInitialized || loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

const AppContent = () => {
  return (
    <div className="min-h-screen flex flex-col font-body selection:bg-primary-100 selection:text-primary-700">
      <Toaster position="top-center" reverseOrder={false} />
      <Navbar />

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/packages" element={<PackageListing />} />
          <Route path="/packages/:id" element={<PackageDetails />} />
          <Route 
            path="/packages/:id/book" 
            element={
              <ProtectedRoute>
                <Booking />
              </ProtectedRoute>
            } 
          />
          <Route path="/hotels" element={<HotelListing />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/cars" element={<CarListing />} />
          <Route path="/cars/:id" element={<CarDetails />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/customize-package" element={<CustomPackage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={
            <div className="h-screen flex flex-col items-center justify-center pt-20">
              <h1 className="text-9xl font-black text-gray-100 mb-0">404</h1>
              <h2 className="text-3xl font-bold text-gray-900 -mt-10 mb-6">Discovery Missing</h2>
              <p className="text-gray-500 mb-10">The destination you're looking for has moved or doesn't exist.</p>
              <a href="/" className="luxury-button">Return To Safety</a>
            </div>
          } />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
