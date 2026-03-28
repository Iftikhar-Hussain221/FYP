import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  FiHome,
  FiPackage,
  FiCalendar,
  FiUsers,
  FiStar,
  FiMail,
  FiSettings,
  FiHome as FiHotel,
  FiTruck,
  FiUserPlus,
  FiMessageSquare,
  FiLogOut,
  FiUser,
  FiHeart,
  FiDollarSign,
  FiClock,
  FiImage,
  FiMap,
  FiTrendingUp,
  FiX,
  FiFolder
} from 'react-icons/fi';
import { HiChevronDown, HiChevronUp } from 'react-icons/hi';
import { logout as logoutService } from '../../services/auth';
import { useAuth } from '../../hooks/useAuth';
import { logout as logoutAction } from '../../store/authSlice';
import { config } from '../../config';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, branch } = useAuth();
  const [isBookingsOpen, setIsBookingsOpen] = React.useState(false);

  const handleLogout = () => {
    logoutService(branch);
    dispatch(logoutAction(branch));
    navigate('/login');
  };

  const adminMenu = [
    { path: '/admin', icon: FiHome, label: 'Dashboard' },
    { path: '/admin/packages', icon: FiPackage, label: 'Packages' },
    { path: '/admin/categories', icon: FiPackage, label: 'Categories' },
    { path: '/admin/destinations', icon: FiMap, label: 'Destinations' },
    { path: '/admin/custom-packages', icon: FiMessageSquare, label: 'Custom Packages' },
    { path: '/admin/bookings', icon: FiCalendar, label: 'Bookings' },
    { path: '/admin/hotels', icon: FiHotel, label: 'Hotels' },
    { path: '/admin/cars', icon: FiFolder, label: 'Cars' },
    { path: '/admin/partners', icon: FiUserPlus, label: 'Partners' },
    { path: '/admin/users', icon: FiUsers, label: 'Users' },
    { path: '/admin/reviews', icon: FiStar, label: 'Reviews' },
    { path: '/admin/contacts', icon: FiMail, label: 'Contacts' },
    { path: '/admin/settings', icon: FiSettings, label: 'Settings' },
  ];

  const hotelPartnerMenu = [
    { path: '/partner/hotel', icon: FiHome, label: 'Dashboard' },
    { path: '/partner/hotel/my-hotel', icon: FiHotel, label: 'My Hotel' },
    { path: '/partner/hotel/rooms', icon: FiPackage, label: 'Rooms Management' },
    { path: '/partner/hotel/bookings', icon: FiCalendar, label: 'Bookings' },
    { path: '/partner/hotel/earnings', icon: FiDollarSign, label: 'Earnings' },
  ];

  const carPartnerMenu = [
    { path: '/partner/car', icon: FiHome, label: 'Dashboard' },
    { path: '/partner/car/my-cars', icon: FiFolder, label: 'My Cars' },
    { path: '/partner/car/availability', icon: FiClock, label: 'Availability' },
    { path: '/partner/car/bookings', icon: FiCalendar, label: 'Bookings' },
    { path: '/partner/car/earnings', icon: FiDollarSign, label: 'Earnings' },
  ];

  const userMenu = [
    { path: '/user', icon: FiHome, label: 'Dashboard' },
    { path: '/user/bookings', icon: FiCalendar, label: 'My Bookings' },
    { path: '/user/custom-package', icon: FiMap, label: 'Custom Package' },
    { path: '/user/wishlist', icon: FiHeart, label: 'Wishlist' },
    { path: '/user/my-reviews', icon: FiStar, label: 'My Reviews' },
    { path: '/user/profile', icon: FiUser, label: 'Profile' },
  ];

  const getMenu = () => {
    if (!user) return [];
    switch (user.role) {
      case 'admin':
        return adminMenu;
      case 'hotel_partner':
        return hotelPartnerMenu;
      case 'car_partner':
        return carPartnerMenu;
      default:
        return userMenu;
    }
  };

  const menu = getMenu();

  const SidebarContent = () => (
    <div className="flex-1 flex flex-col h-full bg-white border-r border-slate-100 shadow-sm">
      {/* Logo Area */}
      <div className="flex flex-col justify-center h-28 px-6 border-b border-slate-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-600/10 transition-transform">
              <span className="text-xl font-black text-white">K</span>
            </div>
            <div>
              <span className="text-lg font-black text-slate-900 tracking-tighter block leading-none">K2ZEN</span>
              <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Adventures</span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-emerald-600 p-2 rounded-xl transition-colors bg-slate-50"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
        {branch === 'user' && (
          <div className="mt-3">
            <a
              href={config.WEBSITE_URL}
              className="flex items-center gap-2 text-[10px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-[0.2em] transition-colors"
            >
              <FiMap className="w-3 h-3" />
              Back to Website
            </a>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 scrollbar-hide space-y-0.5">
        <div className="px-3 mb-4">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Main Menu</p>
        </div>
        {menu.map((item) => {
          if (item.label === 'Bookings' && user?.role === 'admin') {
            return (
              <div key="bookings-group" className="space-y-0.5">
                <div
                  onClick={() => setIsBookingsOpen(!isBookingsOpen)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                    window.location.pathname.includes('/admin/bookings')
                      ? 'bg-emerald-50 text-emerald-700 font-bold shadow-sm'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                      window.location.pathname.includes('/admin/bookings') ? 'bg-white text-emerald-600 shadow-sm' : 'bg-transparent'
                    }`}>
                      <FiCalendar size={18} />
                    </div>
                    <span className="text-xs tracking-tight">Bookings</span>
                  </div>
                  <div className={`transition-transform duration-300 ${isBookingsOpen ? 'rotate-180' : ''}`}>
                    <HiChevronDown 
                      size={20} 
                      className={isBookingsOpen ? 'text-emerald-600' : 'text-slate-400'} 
                    />
                  </div>
                </div>
                
                {isBookingsOpen && (
                  <div className="ml-11 flex flex-col space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                    {[
                      { path: '/admin/bookings/package', label: 'Package' },
                      { path: '/admin/bookings/custom', label: 'Custom' },
                      { path: '/admin/bookings/car', label: 'Car' },
                      { path: '/admin/bookings/hotel', label: 'Hotel' },
                    ].map((subItem) => (
                      <NavLink
                        key={subItem.path}
                        to={subItem.path}
                        className={({ isActive }) =>
                          `px-3 py-2 rounded-lg text-[11px] transition-all ${
                            isActive
                              ? 'text-emerald-700 font-extrabold bg-emerald-50/50'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                          }`
                        }
                      >
                        {subItem.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${isActive
                  ? 'bg-emerald-50 text-emerald-700 font-bold shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
              end={item.path.split('/').length === 2}
            >
              {({ isActive }) => (
                <>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isActive ? 'bg-white text-emerald-600 shadow-sm' : 'bg-transparent'
                    }`}>
                    <item.icon size={18} />
                  </div>
                  <span className="text-xs tracking-tight">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Area with Profile */}
      <div className="p-4 border-t border-slate-50">
        <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 mb-3 group transition-colors cursor-pointer" onClick={() => navigate(`/${user?.role}/profile`)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-black text-base overflow-hidden border border-white/10 shadow-sm">
              {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-slate-900 truncate tracking-tight">{user?.name}</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full h-10 flex items-center justify-center gap-2 px-4 rounded-xl text-[10px] font-black text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-100 transition-all group"
        >
          <FiLogOut size={14} className="group-hover:-translate-x-1 transition-transform" />
          <span className="uppercase tracking-widest">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile sidebar */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${sidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
          }`}
      >
        <div
          className={`absolute inset-0 bg-black transition-opacity duration-300 ${sidebarOpen ? 'opacity-50' : 'opacity-0'
            }`}
          onClick={() => setSidebarOpen(false)}
        />

        <div
          className={`absolute left-0 top-0 h-full w-64 bg-white transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
          <SidebarContent />
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:block lg:w-64 lg:flex-shrink-0">
        <div className="h-full bg-white border-r border-gray-200">
          <SidebarContent />
        </div>
      </div>
    </>
  );
};

export default Sidebar;