import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import ReviewPromptModal from '../common/ReviewPromptModal';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  // Check if current route is public (no sidebar)
  const isPublicRoute = location.pathname.match(/^\/(packages|hotels|cars|about|contact|faq|terms|privacy)(\/|$)/);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // For public routes, render without sidebar
  if (isPublicRoute) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header isPublic={true} />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    );
  }

  // For protected routes, render with sidebar
  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto bg-[#F8FAFC] p-8 md:p-12 scrollbar-custom">
          <div className="max-w-[1440px] mx-auto relative">
            <Outlet />
            <ReviewPromptModal user={user} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;