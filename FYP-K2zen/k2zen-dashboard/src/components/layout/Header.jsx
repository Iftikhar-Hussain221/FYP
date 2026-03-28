import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  FiMenu,
  FiBell,
  FiUser,
  FiLogOut,
  FiSettings,
  FiHelpCircle,
  FiSearch,
  FiGlobe,
} from 'react-icons/fi';
import { logout as logoutService } from '../../services/auth';
import { useAuth } from '../../hooks/useAuth';
import { logout as logoutAction } from '../../store/authSlice';
import { config } from '../../config';

const Header = ({ setSidebarOpen, isPublic = false }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, branch } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logoutService(branch);
    dispatch(logoutAction(branch));
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';

    switch (user.role) {
      case 'admin':
        return '/admin';
      case 'hotel_partner':
        return '/partner/hotel';
      case 'car_partner':
        return '/partner/car';
      default:
        return '/user';
    }
  };

  // Public Header
  if (isPublic) {
    return (
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <img
                className="h-8 w-auto"
                src="/assets/images/logo.svg"
                alt="K2Zen Adventure"
              />
              <span className="text-xl font-bold text-primary-600">K2Zen</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/packages" className="text-gray-700 hover:text-primary-600">Packages</Link>
              <Link to="/hotels" className="text-gray-700 hover:text-primary-600">Hotels</Link>
              <Link to="/cars" className="text-gray-700 hover:text-primary-600">Cars</Link>
              <Link to="/about" className="text-gray-700 hover:text-primary-600">About</Link>
              <Link to="/contact" className="text-gray-700 hover:text-primary-600">Contact</Link>
            </nav>

            {/* Auth Buttons */}
            <div className="flex items-center gap-3">
              {user ? (
                <Link
                  to={getDashboardLink()}
                  className="btn-primary"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary">Login</Link>
                  <Link to="/register" className="btn-primary">Register</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Protected Header (with sidebar toggle)
  return (
    <header className="h-24 bg-white/70 backdrop-blur-2xl border-b border-slate-200/50 sticky top-0 z-30 transition-all duration-500">
      <div className="px-10 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Left section */}
          <div className="flex items-center gap-8">
            <button
              type="button"
              className="lg:hidden text-slate-400 hover:text-emerald-600 p-3 hover:bg-emerald-50 rounded-2xl transition-all"
              onClick={() => setSidebarOpen(true)}
            >
              <FiMenu size={22} />
            </button>

            {/* Search bar */}
            <div className="hidden md:block relative group">
              <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-emerald-500 transition-colors" />
              <input
                type="text"
                placeholder="Quick search... (cmd + k)"
                className="w-96 pl-12 pr-6 py-3.5 text-sm bg-slate-50 border-none rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all font-medium placeholder:text-slate-300"
              />
            </div>

            {/* Back to Website (Only for regular users) */}
            {branch === 'user' && (
              <a
                href={config.WEBSITE_URL}
                className="hidden md:flex items-center gap-2 px-5 py-2.5 text-xs font-black text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl border border-slate-100 transition-all uppercase tracking-widest"
              >
                <FiGlobe className="w-4 h-4" />
                Main Website
              </a>
            )}
          </div>

          {/* Right section */}
          <div className="flex items-center gap-6">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-3.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all"
              >
                <FiBell size={20} />
                <span className="absolute top-3.5 right-3.5 block h-2 w-2 rounded-full bg-rose-500 ring-4 ring-white" />
              </button>

              {/* Notifications dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-4 w-[400px] bg-white rounded-[2rem] shadow-premium border border-slate-100 py-4 z-50 animate-fadeIn">
                  <div className="px-8 py-4 border-b border-slate-50 flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Inbox</h3>
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">2 New</span>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto py-2">
                    <div className="px-8 py-5 hover:bg-slate-50 transition-colors cursor-pointer group">
                      <p className="text-sm font-black text-slate-800 group-hover:text-emerald-600">New Reservoir Confirmed</p>
                      <p className="text-xs text-slate-400 mt-1 font-medium">Your request for K2 Basecamp was approved.</p>
                      <p className="text-[10px] text-slate-300 mt-2 font-bold uppercase">5 min ago</p>
                    </div>
                    <div className="px-8 py-5 hover:bg-slate-50 transition-colors cursor-pointer group">
                      <p className="text-sm font-black text-slate-800 group-hover:text-emerald-600">System Integration</p>
                      <p className="text-xs text-slate-400 mt-1 font-medium">Backend synchronization completed successfully.</p>
                      <p className="text-[10px] text-slate-300 mt-2 font-bold uppercase">1 hour ago</p>
                    </div>
                  </div>
                  <div className="px-8 py-4 border-t border-slate-50 bg-slate-50/50 rounded-b-[2rem]">
                    <button className="text-xs font-black text-slate-400 hover:text-emerald-600 w-full text-center uppercase tracking-widest">
                      Clear Audit Log
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile menu */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-4 pl-2 pr-5 py-2 hover:bg-slate-50 rounded-2xl border border-transparent hover:border-slate-100 transition-all group"
              >
                <div className="h-11 w-11 rounded-xl bg-slate-900 flex items-center justify-center text-white font-black text-sm shadow-xl group-hover:scale-105 transition-transform">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{user?.role?.replace('_', ' ')}</p>
                  <p className="text-sm font-black text-slate-900 tracking-tight leading-none italic">{user?.name?.split(' ')[0]}</p>
                </div>
              </button>

              {/* Profile dropdown */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-4 w-64 bg-white rounded-[2rem] shadow-premium border border-slate-100 p-3 z-50 animate-fadeIn">
                  <div className="px-5 py-5 mb-3 bg-slate-900 rounded-[1.5rem] text-white">
                    <p className="text-sm font-black tracking-tight">{user?.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 mt-1 truncate">{user?.email}</p>
                  </div>
                  <div className="space-y-1">
                    <Link
                      to={getDashboardLink()}
                      className="flex items-center gap-3 px-5 py-3 text-xs font-black text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all uppercase tracking-widest"
                    >
                      <FiUser size={14} />
                      Dashboard
                    </Link>
                    {user?.role === 'user' && (
                      <Link
                        to="/user/profile"
                        className="flex items-center gap-3 px-5 py-3 text-xs font-black text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all uppercase tracking-widest"
                      >
                        <FiSettings size={14} />
                        Profile
                      </Link>
                    )}
                  </div>
                  <div className="h-px bg-slate-100 my-3 mx-3" />
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-5 py-3 text-xs font-black text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-3 transition-all uppercase tracking-widest group"
                  >
                    <FiLogOut size={14} className="group-hover:-translate-x-1 transition-transform" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;