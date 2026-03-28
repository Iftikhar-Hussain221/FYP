import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Public Pages
import Home from '../pages/public/Home';
import Packages from '../pages/public/Packages';
import PackageDetails from '../pages/public/PackageDetails';
import Hotels from '../pages/public/Hotels';
import HotelDetails from '../pages/public/HotelDetails';
import Cars from '../pages/public/Cars';
import CarDetails from '../pages/public/CarDetails';
import About from '../pages/public/About';
import Contact from '../pages/public/Contact';
import FAQ from '../pages/public/FAQ';
import Terms from '../pages/public/Terms';
import Privacy from '../pages/public/Privacy';

const PublicRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/packages" element={<Packages />} />
      <Route path="/packages/:id" element={<PackageDetails />} />
      <Route path="/hotels" element={<Hotels />} />
      <Route path="/hotels/:id" element={<HotelDetails />} />
      <Route path="/cars" element={<Cars />} />
      <Route path="/cars/:id" element={<CarDetails />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
    </Routes>
  );
};

export default PublicRoutes;