import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/api';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import {
    MapPin, Clock, Star, ShieldCheck,
    CheckCircle2, Info, Calendar, Users,
    ArrowLeft, Share2, Heart, MessageCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';

const PackageDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated } = useAuth();
    const [pkg, setPkg] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('itinerary');

    useEffect(() => {
        const fetchPackage = async () => {
            try {
                const response = await api.get(`/packages/${id}`);
                setPkg(response.data.data);
            } catch (error) {
                console.error('Error fetching package details:', error);
                toast.error('Failed to load package details');
            } finally {
                setLoading(false);
            }
        };
        fetchPackage();
    }, [id]);

    if (loading) {
        return (
            <div className="pt-32 flex flex-col items-center justify-center min-h-screen">
                <div className="w-20 h-20 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
                <p className="mt-6 text-gray-500 font-medium">Preparing your adventure...</p>
            </div>
        );
    }

    if (!pkg) {
        return (
            <div className="pt-32 text-center py-20">
                <h2 className="text-3xl font-bold">Package Not Found</h2>
                <button onClick={() => navigate('/packages')} className="mt-6 luxury-button">Back to Packages</button>
            </div>
        );
    }

    const inclusions = [
        'Luxury Accommodation', 'Personal Concierge', 'Private Transfers',
        'Gourmet Breakfast', 'Guided City Tours', 'Entrance Fees'
    ];

    const allImages = [
        pkg.featuredImage?.url || pkg.featuredImage,
        ...(pkg.images || []).map(img => img.url || img)
    ].filter(Boolean);

    return (
        <div className="bg-white min-h-screen">
            {/* Hero Gallery Scroller */}
            <section className="relative h-[55vh] md:h-[75vh] w-full mt-24 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto group">
                {allImages.length > 1 ? (
                    <div className="w-full h-full flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4">
                        {allImages.map((img, idx) => (
                            <div 
                                key={idx} 
                                className={`snap-center shrink-0 h-full rounded-[3.5rem] overflow-hidden shadow-2xl transition-all duration-500 ${
                                    allImages.length === 2 ? 'w-[calc(50%-8px)]' : 'w-[85%] md:w-[70%]'
                                }`}
                            >
                                <img
                                    src={getImageUrl(img, 'https://images.unsplash.com/photo-1544735745-b89b5839ad78')}
                                    className="w-full h-full object-cover"
                                    alt={`${pkg.title} - ${idx + 1}`}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="w-full h-full rounded-[3.5rem] overflow-hidden shadow-2xl">
                        <img
                            src={getImageUrl(allImages[0], 'https://images.unsplash.com/photo-1544735745-b89b5839ad78')}
                            className="w-full h-full object-cover"
                            alt={pkg.title}
                        />
                    </div>
                )}
                
                {allImages.length > 2 && (
                    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 glass px-6 py-2 rounded-full flex items-center space-x-2 text-white text-xs font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                        <span>Scroll To Explore</span>
                        <div className="w-10 h-0.5 bg-white/30 relative overflow-hidden">
                            <motion.div 
                                animate={{ x: [-40, 40] }}
                                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                                className="absolute inset-0 bg-primary-400"
                            />
                        </div>
                    </div>
                )}
            </section>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Main Info */}
                    <div className="lg:w-2/3">
                        <div className="mb-10">
                            <div className="flex flex-wrap items-center gap-4 mb-6">
                                <span className="px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-xs font-black uppercase tracking-widest leading-none">
                                    {pkg.category || 'Exclusive'}
                                </span>
                                <div className="flex items-center space-x-1 text-yellow-500 font-bold bg-yellow-50 px-3 py-1.5 rounded-full ring-1 ring-yellow-100">
                                    <Star size={16} className="fill-yellow-500" />
                                    <span className="text-sm">{pkg.rating || '4.9'} ({pkg.reviewCount || 0} Reviews)</span>
                                </div>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 leading-tight whitespace-pre-wrap">
                                {pkg.title}
                            </h1>
                            <div className="flex flex-wrap items-center gap-6 text-gray-500 font-medium">
                                <div className="flex items-center space-x-2">
                                    <MapPin size={20} className="text-primary-600" />
                                    <span>{pkg.destination || pkg.locations?.[0]?.name || 'Universal'}</span>
                                </div>
                                <div className="flex items-center space-x-2 border-l border-gray-200 pl-6">
                                    <Clock size={20} className="text-primary-600" />
                                    <span>{pkg.duration} Days</span>
                                </div>
                                <div className="flex items-center space-x-2 border-l border-gray-200 pl-6">
                                    <ShieldCheck size={20} className="text-primary-600" />
                                    <span>Verified Destination</span>
                                </div>
                            </div>
                        </div>

                        {/* Content Tabs */}
                        <div className="border-b border-gray-100 mb-10 flex space-x-8">
                            {['itinerary', 'details', 'reviews'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`pb-4 text-sm font-black uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-primary-600' : 'text-gray-400 hover:text-gray-900'
                                        }`}
                                >
                                    {tab}
                                    {activeTab === tab && (
                                        <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600" />
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-10 leading-relaxed text-gray-600 font-light text-lg">
                            {activeTab === 'itinerary' && (
                                <div className="space-y-12">
                                    <div className="prose prose-lg max-w-none">
                                        <p>{pkg.description}</p>
                                    </div>

                                    {/* Properly Rendered Itinerary */}
                                    {pkg.itinerary && pkg.itinerary.length > 0 ? (
                                        <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-primary-100">
                                            {pkg.itinerary.map((day, idx) => (
                                                <div key={idx} className="relative pl-12 group">
                                                    <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-bold shadow-lg shadow-primary-200 group-hover:scale-110 transition-transform">
                                                        {day.day}
                                                    </div>
                                                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm group-hover:shadow-xl group-hover:border-primary-100 transition-all">
                                                        <h3 className="text-xl font-black text-gray-900 mb-3">{day.title}</h3>
                                                        <p className="text-gray-500 text-sm leading-relaxed mb-4">{day.description}</p>
                                                        {day.meals && day.meals.length > 0 && (
                                                            <div className="flex flex-wrap gap-2">
                                                                {day.meals.map((meal, mIdx) => (
                                                                    <span key={mIdx} className="px-3 py-1 bg-primary-50 text-primary-600 text-[10px] font-black uppercase tracking-widest rounded-lg">
                                                                        {meal}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="bg-gray-50 p-8 rounded-3xl text-center border border-dashed border-gray-200">
                                            <p className="text-gray-400 font-medium italic">Detailed itinerary coming soon...</p>
                                        </div>
                                    )}

                                    {/* Highlights Grid */}
                                    <div className="pt-8 border-t border-gray-100">
                                        <h3 className="text-xl font-bold text-gray-900 mb-6">Package Highlights</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {(pkg.inclusions && pkg.inclusions.length > 0 ? pkg.inclusions : inclusions).map((item, i) => (
                                                <div key={i} className="flex items-center space-x-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                                    <CheckCircle2 size={24} className="text-primary-500" />
                                                    <span className="font-medium text-gray-700">{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Visual Discovery Gallery */}
                                    {pkg.images && pkg.images.length > 0 && (
                                        <div className="pt-16 border-t border-gray-100">
                                            <div className="flex items-center justify-between mb-8">
                                                <div>
                                                    <span className="text-primary-600 font-black uppercase tracking-widest text-[10px] mb-2 block">Visual Discovery</span>
                                                    <h3 className="text-3xl font-black text-gray-900">Captured Moments</h3>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                {pkg.images.map((img, idx) => (
                                                    <motion.div
                                                        key={idx}
                                                        whileHover={{ scale: 1.02 }}
                                                        className="aspect-[4/3] rounded-3xl overflow-hidden shadow-sm border border-gray-100 group cursor-pointer"
                                                    >
                                                        <img
                                                            src={getImageUrl(img.url || img)}
                                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                            alt={`${pkg.title} gallery ${idx + 1}`}
                                                            onClick={() => window.open(getImageUrl(img.url || img), '_blank')}
                                                        />
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'details' && (
                                <div className="p-8 rounded-[2rem] bg-primary-50 border border-primary-100">
                                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-3">
                                        <Info size={24} className="text-primary-600" />
                                        <span>Important Information</span>
                                    </h3>
                                    <ul className="space-y-4 font-medium text-gray-700">
                                        <li className="flex items-start space-x-3">
                                            <div className="mt-1.5 w-1.5 h-1.5 bg-primary-600 rounded-full shrink-0"></div>
                                            <span>Confirmation within 24 hours of booking.</span>
                                        </li>
                                        <li className="flex items-start space-x-3">
                                            <div className="mt-1.5 w-1.5 h-1.5 bg-primary-600 rounded-full shrink-0"></div>
                                            <span>Free cancellation up to 7 days before departure.</span>
                                        </li>
                                        <li className="flex items-start space-x-3">
                                            <div className="mt-1.5 w-1.5 h-1.5 bg-primary-600 rounded-full shrink-0"></div>
                                            <span>Minimum age: 12 years if accompanied by an adult.</span>
                                        </li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Booking Sidebar */}
                    <aside className="lg:w-1/3">
                        <div className="sticky top-32 glass p-8 rounded-[3rem] shadow-2xl border border-white/40 ring-1 ring-gray-900/5">
                            <div className="flex items-end justify-between mb-8">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1 leading-none">Total Package Price</p>
                                    <p className="text-4xl font-black text-gray-900 leading-none">PKR {pkg.price}</p>
                                </div>
                                <div className="flex items-center space-x-2 mb-1">
                                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors cursor-pointer border border-gray-100">
                                        <Heart size={20} />
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-primary-600 transition-colors cursor-pointer border border-gray-100">
                                        <Share2 size={20} />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100 group hover:border-primary-500 transition-colors cursor-pointer">
                                    <div className="flex items-center space-x-3">
                                        <Calendar size={20} className="text-gray-400 group-hover:text-primary-600" />
                                        <span className="font-bold text-sm text-gray-700">Select Date</span>
                                    </div>
                                    <ChevronDownIcon size={16} className="text-gray-400" />
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100 group hover:border-primary-500 transition-colors cursor-pointer">
                                    <div className="flex items-center space-x-3">
                                        <Users size={20} className="text-gray-400 group-hover:text-primary-600" />
                                        <span className="font-bold text-sm text-gray-700">Number of Guests</span>
                                    </div>
                                    <ChevronDownIcon size={16} className="text-gray-400" />
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    if (!isAuthenticated) {
                                        toast.error('Please login to book this package');
                                        navigate('/login', { state: { from: location } });
                                        return;
                                    }
                                    navigate(`/packages/${id}/book`);
                                }}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white py-5 px-6 rounded-2xl font-black text-lg transition-all duration-300 shadow-xl shadow-primary-200 active:scale-95 mb-4 group flex items-center justify-center space-x-3"
                            >
                                <span>Book Your Adventure</span>
                            </button>

                            <div className="flex items-center justify-center space-x-4 text-gray-400 font-bold uppercase tracking-tighter text-[10px] mt-6">
                                <span className="flex items-center space-x-1">
                                    <ShieldCheck size={12} className="text-green-500" />
                                    <span>Secure Payment</span>
                                </span>
                                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                <span>Best Price Guarantee</span>
                            </div>
                        </div>

                        <div className="mt-8 p-6 text-center">
                            <p className="text-gray-400 text-sm font-medium flex items-center justify-center space-x-2">
                                <MessageCircle size={18} />
                                <span>Questions? Ask our experts</span>
                            </p>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
};

const ChevronDownIcon = ({ size, className }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="m6 9 6 6 6-6"></path>
    </svg>
);

export default PackageDetails;
