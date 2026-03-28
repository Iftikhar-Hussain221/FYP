import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Search, User, Globe, MapPin, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/api';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const location = useLocation();
    const isHomePage = location.pathname === '/';
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [destinations, setDestinations] = useState([]);
    const [destDropdownOpen, setDestDropdownOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    const getDashboardPath = (role) => {
        if (role === 'admin') return 'admin';
        if (role === 'hotel_partner' || role === 'car_partner') return 'partner';
        return 'user';
    };

    const dashboardUrl = user ? `http://localhost:5174/${getDashboardPath(user.role)}?token=${localStorage.getItem('token')}` : '#';

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        fetchDestinations();
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const fetchDestinations = async () => {
        try {
            const response = await api.get('packages/all-destinations');
            if (response.data.success) {
                setDestinations(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching destinations:', error);
        }
    };

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Destinations', path: '/packages', hasDropdown: true },
        { name: 'Hotels', path: '/hotels' },
        { name: 'Cars', path: '/cars' },
        { name: 'Customize', path: '/customize-package' },
        { name: 'Gallery', path: '/gallery' },
        { name: 'About', path: '/about' },
        { name: 'Contact', path: '/contact' },
    ];

    // Determine navbar styling based on page and scroll position
    const isSticky = scrolled || !isHomePage;
    const navTextClass = isSticky ? 'text-gray-900' : 'text-white';
    const navSubTextClass = isSticky ? 'text-gray-700' : 'text-white/80';

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isSticky ? 'py-3 glass' : 'py-6 bg-transparent'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2 group">
                        <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300 shadow-lg">
                            <span className="text-white font-bold text-xl">K2</span>
                        </div>
                        <span className={`text-2xl font-bold font-heading transition-colors duration-300 ${navTextClass}`}>
                            Zen<span className="text-primary-500 underline underline-offset-4 decoration-2">Adventure</span>
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center space-x-8">
                        {navLinks.map((link) => (
                            <div
                                key={link.name}
                                className="relative group"
                                onMouseEnter={() => link.hasDropdown && setDestDropdownOpen(true)}
                                onMouseLeave={() => link.hasDropdown && setDestDropdownOpen(false)}
                            >
                                <NavLink
                                    to={link.path}
                                    className={({ isActive }) => `
                    flex items-center space-x-1 text-sm font-medium transition-colors duration-300
                    ${isSticky ? (isActive ? 'text-primary-600' : 'text-gray-700 hover:text-primary-600')
                                            : (isActive ? 'text-white underline' : 'text-white/80 hover:text-white')}
                  `}
                                >
                                    <span>{link.name}</span>
                                    {link.hasDropdown && <ChevronDown size={14} className={`ml-1 transition-transform duration-300 ${destDropdownOpen ? 'rotate-180' : ''}`} />}
                                </NavLink>
                                {/* Underline animation on hover */}
                                <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary-500 transition-all duration-300 group-hover:w-full"></div>
                                
                                {link.hasDropdown && (
                                    <AnimatePresence>
                                        {destDropdownOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 10 }}
                                                className="absolute top-full left-0 pt-2 w-64 z-[100]"
                                            >
                                                <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-100 overflow-hidden">
                                                    <div className="grid grid-cols-1 gap-2">
                                                        {(destinations && destinations.length > 0) ? (
                                                            destinations.map((dest) => (
                                                                <Link
                                                                    key={dest._id}
                                                                    to={`/packages?city=${dest.name}`}
                                                                    className="flex items-center space-x-3 p-3 rounded-xl hover:bg-primary-50 transition-colors group/item"
                                                                    onClick={() => setDestDropdownOpen(false)}
                                                                >
                                                                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 group-hover/item:bg-primary-600 group-hover/item:text-white transition-colors">
                                                                        <MapPin size={16} />
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-sm font-bold text-gray-900 line-clamp-1">{dest.name}</p>
                                                                        <p className="text-xs text-gray-500">Explore adventures</p>
                                                                    </div>
                                                                </Link>
                                                            ))
                                                        ) : (
                                                            <div className="p-4 text-center text-gray-500 text-sm">
                                                                {destinations ? "No destinations found" : "Loading destinations..."}
                                                            </div>
                                                        )}
                                                        <div className="border-t border-gray-50 mt-2 pt-2">
                                                            <Link
                                                                to="/packages"
                                                                className="block text-center text-xs font-bold text-primary-600 hover:text-primary-700"
                                                                onClick={() => setDestDropdownOpen(false)}
                                                            >
                                                                View All Destinations
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Right Action Icons */}
                    <div className="hidden lg:flex items-center space-x-5">
                        <button className={`p-2 rounded-full transition-colors duration-300 ${isSticky ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/10'
                            }`}>
                            <Search size={20} />
                        </button>
                        <button className={`p-2 rounded-full transition-colors duration-300 ${isSticky ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/10'
                            }`}>
                            <Globe size={20} />
                        </button>
                        <div className={`h-6 w-[1px] ${isSticky ? 'bg-gray-200' : 'bg-white/20'}`}></div>

                        {isAuthenticated ? (
                            <div className="relative"
                                onMouseEnter={() => setProfileDropdownOpen(true)}
                                onMouseLeave={() => setProfileDropdownOpen(false)}
                            >
                                <button className="flex items-center space-x-3 p-1.5 rounded-full hover:bg-white/10 transition-all duration-300">
                                    <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-sm shadow-lg ring-2 ring-white/20 group-hover:ring-primary-400">
                                        {user?.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className={`hidden xl:block text-left ${navTextClass}`}>
                                        <p className="text-xs font-black uppercase tracking-widest leading-none mb-1">{user?.name.split(' ')[0]}</p>
                                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">{user?.role || 'Traveler'}</p>
                                    </div>
                                    <ChevronDown size={14} className={`transition-transform duration-300 ${profileDropdownOpen ? 'rotate-180' : ''} ${isSticky ? 'text-gray-400' : 'text-white/60'}`} />
                                </button>

                                <AnimatePresence>
                                    {profileDropdownOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute right-0 top-full pt-2 w-56 z-[100]"
                                        >
                                            <div className="bg-white rounded-2xl shadow-2xl p-2 border border-gray-100 overflow-hidden">
                                                <div className="p-3 mb-2 bg-gray-50 rounded-xl">
                                                    <p className="text-xs font-black text-gray-900 line-clamp-1">{user?.name}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold truncate">{user?.email}</p>
                                                </div>
                                                
                                                <a 
                                                    href={dashboardUrl} 
                                                    className="flex items-center space-x-3 p-3 rounded-xl hover:bg-primary-50 text-gray-700 hover:text-primary-600 transition-all group/item"
                                                >
                                                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 group-hover/item:bg-primary-600 group-hover/item:text-white transition-colors">
                                                        <User size={16} />
                                                    </div>
                                                    <span className="text-sm font-bold">My Dashboard</span>
                                                </a>

                                                <button
                                                    onClick={logout}
                                                    className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-red-50 text-gray-700 hover:text-red-600 transition-all group/item mt-1"
                                                >
                                                    <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-red-600 group-hover/item:bg-red-600 group-hover/item:text-white transition-colors">
                                                        <LogOut size={16} />
                                                    </div>
                                                    <span className="text-sm font-bold">Logout</span>
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-5">
                                <Link
                                    to="/login"
                                    className={`flex items-center space-x-2 text-sm font-medium transition-colors duration-300 ${isSticky ? 'text-gray-700 hover:text-primary-600' : 'text-white hover:text-white/80'
                                        }`}
                                >
                                    <User size={18} />
                                    <span>Login</span>
                                </Link>
                                <Link
                                    to="/register"
                                    className={`text-sm font-bold px-6 py-2.5 rounded-full transition-all duration-300 ${isSticky ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-100' : 'bg-white text-primary-600 hover:bg-gray-100'}`}
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="lg:hidden flex items-center text-shadow-sm">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className={`p-2 rounded-lg transition-colors duration-300 ${isSticky ? 'text-gray-900' : 'text-white'
                                }`}
                        >
                            {isOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: '100%' }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 right-0 w-full sm:w-80 bg-white z-[60] shadow-2xl lg:hidden p-6"
                    >
                        <div className="flex justify-between items-center mb-10">
                            <span className="text-xl font-bold font-heading text-primary-600">K2Zen</span>
                            <button onClick={() => setIsOpen(false)} className="p-2 text-gray-500 hover:text-gray-900 border border-gray-100 rounded-full">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            {navLinks.map((link) => (
                                <div key={link.name}>
                                    {link.hasDropdown ? (
                                        <div className="space-y-2">
                                            <button
                                                onClick={() => setDestDropdownOpen(!destDropdownOpen)}
                                                className="flex items-center justify-between w-full text-lg font-medium py-2 text-gray-700 border-b border-gray-50"
                                            >
                                                <span>{link.name}</span>
                                                <ChevronDown size={20} className={`transition-transform duration-300 ${destDropdownOpen ? 'rotate-180' : ''}`} />
                                            </button>
                                            <AnimatePresence>
                                                {destDropdownOpen && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="overflow-hidden pl-4 space-y-2"
                                                    >
                                                        {destinations.map((dest) => (
                                                            <Link
                                                                key={dest._id}
                                                                to={`/packages?city=${dest.name}`}
                                                                onClick={() => {
                                                                    setIsOpen(false);
                                                                    setDestDropdownOpen(false);
                                                                }}
                                                                className="block text-gray-500 hover:text-primary-600 font-medium py-1"
                                                            >
                                                                {dest.name}
                                                            </Link>
                                                        ))}
                                                        <Link
                                                            to="/packages"
                                                            onClick={() => {
                                                                setIsOpen(false);
                                                                setDestDropdownOpen(false);
                                                            }}
                                                            className="block text-primary-600 font-bold py-1 text-sm pt-2"
                                                        >
                                                            View All Destinations
                                                        </Link>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    ) : (
                                        <NavLink
                                            to={link.path}
                                            onClick={() => setIsOpen(false)}
                                            className={({ isActive }) => `
                            block text-lg font-medium transition-all duration-300 py-2 border-b border-gray-50
                            ${isActive ? 'text-primary-600 border-primary-100 pl-2' : 'text-gray-700 hover:text-primary-600'}
                          `}
                                        >
                                            {link.name}
                                        </NavLink>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 space-y-4">
                            {isAuthenticated ? (
                                <>
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-2xl mb-4">
                                        <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                                            {user?.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-gray-900 font-bold">{user?.name}</p>
                                            <p className="text-gray-500 text-sm truncate max-w-[180px]">{user?.email}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3 mb-6">
                                        <a
                                            href={dashboardUrl}
                                            className="flex items-center justify-center w-full py-4 bg-primary-50 text-primary-600 rounded-xl font-bold hover:bg-primary-100 transition-all gap-2"
                                        >
                                            <User size={20} /> Dashboard
                                        </a>
                                        <button
                                            onClick={() => {
                                                logout();
                                                setIsOpen(false);
                                            }}
                                            className="flex items-center justify-center w-full py-4 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-all gap-2"
                                        >
                                            <LogOut size={20} /> Logout
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center justify-center w-full py-3 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors">
                                        Login
                                    </Link>
                                    <Link to="/register" onClick={() => setIsOpen(false)} className="flex items-center justify-center w-full py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 shadow-lg shadow-primary-100 transition-all">
                                        Sign Up
                                    </Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
