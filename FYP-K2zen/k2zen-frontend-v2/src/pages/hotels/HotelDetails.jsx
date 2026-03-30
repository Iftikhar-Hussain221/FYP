import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import {
    MapPin, Star, ShieldCheck, Wifi, Utensils,
    Car, Bell, Coffee, Tv, Wind, Waves,
    ChevronRight, Calendar, Users, Info, Heart, Share2, ArrowLeft, Building
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getImageUrl } from '../../utils/imageUtils';

const HotelDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated } = useAuth();
    const [hotel, setHotel] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    // Booking state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [bookingData, setBookingData] = useState({
        roomType: '',
        checkInDate: '',
        checkOutDate: '',
        guests: { adults: 2, children: 0 }
    });

    useEffect(() => {
        const fetchHotel = async () => {
            try {
                const response = await api.get(`/public/hotels/${id}`);
                setHotel(response.data.data);
                if (response.data.data.rooms?.length > 0) {
                    setBookingData(prev => ({ ...prev, roomType: response.data.data.rooms[0].type }));
                }
            } catch (error) {
                console.error('Error fetching hotel details:', error);
                toast.error('Failed to load hotel details');
            } finally {
                setLoading(false);
            }
        };
        fetchHotel();
    }, [id]);

    const handleBookingSubmit = async () => {
        if (!bookingData.checkInDate || !bookingData.checkOutDate) {
            toast.error('Please select check-in and check-out dates');
            return;
        }

        const checkIn = new Date(bookingData.checkInDate);
        const checkOut = new Date(bookingData.checkOutDate);

        if (checkIn >= checkOut) {
            toast.error('Check-out date must be after check-in date');
            return;
        }

        if (!isAuthenticated) {
            toast.error('Please login to book a hotel');
            navigate('/login', { state: { from: location } });
            return;
        }

        setIsSubmitting(true);
        try {
            // Find the selected room
            const selectedRoom = hotel.rooms.find(r => r.type === bookingData.roomType);
            const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
            const totalPrice = (selectedRoom?.pricePerNight || hotel.basePrice || 0) * nights;

            await api.post('/user/bookings', {
                bookingType: 'hotel',
                itemId: hotel._id,
                bookingDetails: {
                    startDate: bookingData.checkInDate,
                    endDate: bookingData.checkOutDate,
                    roomType: bookingData.roomType,
                    numberOfNights: nights,
                    numberOfPeople: bookingData.guests.adults + bookingData.guests.children,
                },
                specialRequests: `Adults: ${bookingData.guests.adults}, Children: ${bookingData.guests.children}`
            });

            toast.success('Booking request submitted successfully!');
            const token = localStorage.getItem('token');
            window.location.href = `http://localhost:5174/user?token=${token}`;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit booking');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="pt-40 flex flex-col items-center justify-center min-h-screen bg-gray-50">
                <div className="w-24 h-24 border-8 border-primary-100 border-t-primary-600 rounded-full animate-spin"></div>
                <p className="mt-8 text-gray-400 font-black uppercase tracking-widest text-sm">Curating your stay...</p>
            </div>
        );
    }

    if (!hotel) {
        return (
            <div className="pt-40 text-center py-24 min-h-screen">
                <h2 className="text-4xl font-black mb-8">Sanctuary Missing</h2>
                <button onClick={() => navigate('/hotels')} className="luxury-button">Return to Collection</button>
            </div>
        );
    }



    // Find the currently selected room or default to the first one for price display
    const currentSelectedRoom = hotel.rooms?.find(r => r.type === bookingData.roomType) || hotel.rooms?.[0] || {};
    const displayPrice = currentSelectedRoom.pricePerNight || hotel.basePrice || 'N/A';

    return (
        <div className="bg-white min-h-screen pb-24">
            {/* Immersive Gallery Header */}
            <section className="relative h-[80vh] w-full pt-28 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto">
                <div className="h-full rounded-[3.5rem] overflow-hidden grid grid-cols-1 md:grid-cols-12 grid-rows-2 gap-3 md:gap-4">
                    {/* Primary Image */}
                    <motion.div
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="md:col-span-8 md:row-span-2 relative group overflow-hidden"
                    >
                        <img
                            src={getImageUrl(hotel.images[0]?.url || hotel.images[0], 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb')}
                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                            alt={hotel.name}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                        <div className="absolute bottom-10 left-10 text-left">
                            <button onClick={() => navigate('/hotels')} className="glass-dark px-4 py-2 rounded-xl text-white text-xs font-black uppercase tracking-widest mb-6 flex items-center space-x-2 border-white/10 hover:bg-white/20 transition-all">
                                <ArrowLeft size={16} />
                                <span>Collection</span>
                            </button>
                            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight drop-shadow-2xl">
                                {hotel.name}
                            </h1>
                        </div>
                    </motion.div>

                    {/* Secondary Images */}
                    <div className="hidden md:block md:col-span-4 md:row-span-1 relative group overflow-hidden bg-gray-100 rounded-tr-[3.5rem] md:rounded-none">
                        <img src={getImageUrl(hotel.images[1]?.url || hotel.images[1], 'https://images.unsplash.com/photo-1571896349842-33c89424de2d')} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Suite view" />
                    </div>
                    <div className="hidden md:block md:col-span-2 md:row-span-1 relative group overflow-hidden bg-gray-100">
                        <img src={getImageUrl(hotel.images[2]?.url || hotel.images[2], 'https://images.unsplash.com/photo-1566665797739-1674de7a421a')} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Amenity" />
                    </div>
                    <div className="hidden md:block md:col-span-2 md:row-span-1 relative group overflow-hidden bg-gray-100 rounded-br-[3.5rem] md:rounded-none">
                        <img src={getImageUrl(hotel.images[3]?.url || hotel.images[3], 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c')} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Lounge" />
                        {hotel.images?.length > 4 && (
                            <button className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white font-black uppercase tracking-widest text-xs border border-white/30 px-6 py-2 rounded-full">View All {hotel.images.length}</span>
                            </button>
                        )}
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="flex flex-col lg:flex-row gap-16 xl:gap-20">
                    {/* Left Content */}
                    <div className="lg:w-[60%] text-left">
                        {/* Location & Rating */}
                        <div className="flex flex-wrap items-center justify-between gap-8 mb-10 pb-10 border-b border-gray-100">
                            <div className="flex gap-8">
                                <div className="flex items-center space-x-3 text-gray-500 font-bold">
                                    <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center shrink-0">
                                        <MapPin size={24} className="text-primary-600" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase text-gray-400 tracking-widest leading-none mb-1">Location</p>
                                        <p className="text-gray-900 leading-none">{hotel.location?.city || 'Elite Sector'}, {hotel.location?.country || 'Global'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3 text-gray-500 font-bold">
                                    <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center shrink-0">
                                        <Star size={24} className="text-yellow-500 fill-yellow-500" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase text-gray-400 tracking-widest leading-none mb-1">Rating</p>
                                        <p className="text-gray-900 leading-none">{hotel.starRating || hotel.rating || '5.0'} Stars</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <button className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-red-50 hover:border-red-100 hover:text-red-500 transition-all text-gray-400">
                                    <Heart size={18} />
                                </button>
                                <button className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-primary-50 hover:border-primary-100 hover:text-primary-600 transition-all text-gray-400">
                                    <Share2 size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex space-x-8 md:space-x-12 mb-12 relative overflow-x-auto pb-2 scrollbar-hide">
                            {['overview', 'rooms', 'location', 'policies'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`text-sm font-black uppercase tracking-[0.2em] pb-4 transition-all relative shrink-0 ${activeTab === tab ? 'text-primary-600' : 'text-gray-400 hover:text-gray-900'}`}
                                >
                                    {tab}
                                    {activeTab === tab && <motion.div layoutId="hotel-tab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary-600 rounded-full" />}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="prose prose-lg max-w-none text-gray-600 font-light leading-relaxed"
                            >
                                {activeTab === 'overview' && (
                                    <div className="space-y-8">
                                        <h2 className="text-3xl font-black text-gray-900 leading-tight">About {hotel.name}</h2>
                                        <div dangerouslySetInnerHTML={{ __html: hotel.description || '<p>Step into a world of ultimate refinement. Our estate offers an unparalleled sanctuary for those who seek the extraordinary. From handcrafted interiors to world-class service, every moment here is curated to perfection.</p>' }} />
                                    </div>
                                )}

                                {activeTab === 'rooms' && (
                                    <div className="space-y-6">
                                        <h2 className="text-3xl font-black text-gray-900 mb-8">Elite Accommodations</h2>
                                        {hotel.rooms?.length > 0 ? hotel.rooms.map((room, i) => (
                                            <div key={i} className={`flex flex-col gap-6 p-6 rounded-3xl border transition-all cursor-pointer ${bookingData.roomType === room.type ? 'border-primary-500 bg-primary-50/30 shadow-md shadow-primary-500/10' : 'border-gray-100 bg-white hover:border-primary-200'}`} onClick={() => setBookingData({ ...bookingData, roomType: room.type })}>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <div className="md:col-span-1 space-y-2">
                                                        <div className="w-full h-48 rounded-2xl overflow-hidden bg-gray-100">
                                                            <img 
                                                                src={getImageUrl(room.images?.[0]?.url || room.images?.[0], 'https://images.unsplash.com/photo-1590490359683-658d3d23f972?q=80&w=400')} 
                                                                className="w-full h-full object-cover" 
                                                                alt={room.name} 
                                                            />
                                                        </div>
                                                        {room.images?.length > 1 && (
                                                            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                                                                {room.images.slice(1, 5).map((img, idx) => (
                                                                    <div key={idx} className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-gray-100">
                                                                        <img src={getImageUrl(img?.url || img)} className="w-full h-full object-cover" alt="Gallery" />
                                                                    </div>
                                                                ))}
                                                                {room.images.length > 5 && (
                                                                    <div className="w-12 h-12 rounded-lg bg-gray-900/10 flex items-center justify-center text-[10px] font-black text-gray-500 border border-gray-100 shrink-0">
                                                                        +{room.images.length - 5}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="md:col-span-2 text-left space-y-4">
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <h4 className="text-2xl font-black text-gray-900">{room.name}</h4>
                                                                <p className="text-xs font-black uppercase tracking-widest text-primary-600 mt-1">{room.type} Room Type</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-3xl font-black text-primary-600">PKR {room.pricePerNight}</p>
                                                                <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mt-1">Per night</p>
                                                            </div>
                                                        </div>
                                                        <p className="text-gray-500 font-medium leading-relaxed">{room.description || `Luxury accommodation with ${room.bedType || 'premium'} beds and ${room.capacity} person capacity.`}</p>
                                                        <div className="flex flex-wrap gap-6 pt-2">
                                                            <div className="flex items-center space-x-2 bg-gray-50 px-4 py-2 rounded-xl">
                                                                <Users size={16} className="text-primary-500" />
                                                                <span className="text-xs font-black text-gray-700">Capacity: {room.capacity}</span>
                                                            </div>
                                                            <div className="flex items-center space-x-2 bg-gray-50 px-4 py-2 rounded-xl">
                                                                <Building size={16} className="text-primary-500" />
                                                                <span className="text-xs font-black text-gray-700">Bed: {room.bedType || 'Standard'}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="p-12 border-2 border-dashed border-gray-100 rounded-[2.5rem] bg-gray-50 text-center">
                                                <Building size={32} className="mx-auto text-gray-300 mb-4" />
                                                <h3 className="text-lg font-bold text-gray-900 mb-2">No Room Details</h3>
                                                <p className="text-gray-500 font-medium">Standard luxury suites are available upon booking request.</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'location' && (
                                    <div className="space-y-10">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100">
                                                <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-3">
                                                    <MapPin size={24} className="text-primary-500" />
                                                    Address Details
                                                </h3>
                                                <div className="space-y-4">
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Street Address</p>
                                                        <p className="font-bold text-gray-900">{hotel.location?.address || 'Premium Resort Drive'}</p>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">City / Area</p>
                                                            <p className="font-bold text-gray-900">{hotel.location?.city || 'Elite Sector'}</p>
                                                            <p className="text-xs text-gray-500">{hotel.location?.area}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Country</p>
                                                            <p className="font-bold text-gray-900">{hotel.location?.country || 'Global'}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100 flex flex-col justify-center text-center">
                                                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                                                    <Info size={24} className="text-primary-500" />
                                                </div>
                                                <h3 className="text-lg font-black text-gray-900 mb-2">Prime Location</h3>
                                                <p className="text-sm text-gray-500 font-medium">Situated in one of the most exclusive districts, offering serenity and accessibility.</p>
                                            </div>
                                        </div>

                                        {hotel.location?.coordinates?.lat && hotel.location?.coordinates?.lng && (
                                            <div className="w-full h-80 rounded-[2.5rem] bg-gray-100 flex items-center justify-center border border-gray-100 overflow-hidden relative group">
                                                <div className="absolute inset-0 bg-primary-900/5 group-hover:bg-transparent transition-colors z-10"></div>
                                                <p className="font-black text-gray-300 uppercase tracking-widest text-xs z-20">Interactive Map View</p>
                                                {/* In a real scenario, an actual map component would go here */}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'policies' && (
                                    <div className="space-y-8">
                                        <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100">
                                            <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                                                <Calendar size={20} className="text-primary-500" />
                                                Check-in / Check-out
                                            </h3>
                                            <div className="flex gap-12 text-sm font-medium">
                                                <div>
                                                    <p className="text-gray-400 mb-1 uppercase tracking-widest text-[10px] font-black">Check-in from</p>
                                                    <p className="text-gray-900 text-lg">{hotel.policies?.checkIn || '14:00'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-400 mb-1 uppercase tracking-widest text-[10px] font-black">Check-out until</p>
                                                    <p className="text-gray-900 text-lg">{hotel.policies?.checkOut || '11:00'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div>
                                                <h4 className="font-bold text-gray-900 mb-2">Cancellation Policy</h4>
                                                <p className="text-sm">{hotel.policies?.cancellationPolicy || 'Flexible cancellation available up to 48 hours before check-in.'}</p>
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 mb-2">Children & Extra Beds</h4>
                                                <p className="text-sm">{hotel.policies?.childPolicy || 'Children of all ages are welcome. Extra beds available upon request.'}</p>
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 mb-2">Pets</h4>
                                                <p className="text-sm">{hotel.policies?.petPolicy || 'Pets are not allowed in the premises.'}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Right Booking Sidebar */}
                    <aside className="lg:w-[40%]">
                        <div className="sticky top-28 bg-white p-8 lg:p-10 rounded-[3rem] shadow-2xl shadow-gray-200/50 border border-gray-100 box-border">
                            <div className="mb-8 pb-8 border-b border-gray-100 text-left">
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary-600 mb-3">Reserve Your Stay</p>
                                <div className="flex items-end space-x-2">
                                    <span className="text-4xl lg:text-5xl font-black text-gray-900 tracking-tight">PKR {displayPrice}</span>
                                    <span className="text-gray-400 font-bold mb-1.5">/ night</span>
                                </div>
                            </div>

                            <div className="space-y-6 mb-8 text-left">
                                {/* Room Selection */}
                                {hotel.rooms?.length > 0 && (
                                    <div className="group">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-2">Select Room</label>
                                        <div className="relative">
                                            <select
                                                value={bookingData.roomType}
                                                onChange={(e) => setBookingData({ ...bookingData, roomType: e.target.value })}
                                                className="w-full appearance-none bg-gray-50 border border-gray-100 text-gray-900 text-sm font-bold rounded-2xl p-5 pr-10 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none cursor-pointer transition-all"
                                            >
                                                {hotel.rooms.map(room => (
                                                    <option key={room.type} value={room.type}>{room.type.charAt(0).toUpperCase() + room.type.slice(1)} Room</option>
                                                ))}
                                            </select>
                                            <Building className="absolute right-5 top-1/2 -translate-y-1/2 text-primary-500 pointer-events-none" size={18} />
                                        </div>
                                    </div>
                                )}

                                {/* Dates */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="group border border-gray-100 rounded-2xl p-4 bg-gray-50 focus-within:border-primary-500 focus-within:ring-1 focus-within:ring-primary-500 transition-all">
                                        <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Check In</label>
                                        <input
                                            type="date"
                                            value={bookingData.checkInDate}
                                            onChange={(e) => setBookingData({ ...bookingData, checkInDate: e.target.value })}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full bg-transparent border-none p-0 text-sm font-bold text-gray-900 focus:ring-0 outline-none cursor-pointer"
                                        />
                                    </div>
                                    <div className="group border border-gray-100 rounded-2xl p-4 bg-gray-50 focus-within:border-primary-500 focus-within:ring-1 focus-within:ring-primary-500 transition-all">
                                        <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Check Out</label>
                                        <input
                                            type="date"
                                            value={bookingData.checkOutDate}
                                            onChange={(e) => setBookingData({ ...bookingData, checkOutDate: e.target.value })}
                                            min={bookingData.checkInDate || new Date().toISOString().split('T')[0]}
                                            className="w-full bg-transparent border-none p-0 text-sm font-bold text-gray-900 focus:ring-0 outline-none cursor-pointer"
                                        />
                                    </div>
                                </div>

                                {/* Guests */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="group border border-gray-100 rounded-2xl p-4 bg-gray-50 flex items-center justify-between">
                                        <div>
                                            <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Adults</label>
                                            <input
                                                type="number"
                                                min="1"
                                                max="10"
                                                value={bookingData.guests.adults}
                                                onChange={(e) => setBookingData({ ...bookingData, guests: { ...bookingData.guests, adults: parseInt(e.target.value) || 1 } })}
                                                className="w-full bg-transparent border-none p-0 text-sm font-bold text-gray-900 focus:ring-0 outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="group border border-gray-100 rounded-2xl p-4 bg-gray-50 flex items-center justify-between">
                                        <div>
                                            <label className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Children</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="10"
                                                value={bookingData.guests.children}
                                                onChange={(e) => setBookingData({ ...bookingData, guests: { ...bookingData.guests, children: parseInt(e.target.value) || 0 } })}
                                                className="w-full bg-transparent border-none p-0 text-sm font-bold text-gray-900 focus:ring-0 outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleBookingSubmit}
                                disabled={isSubmitting}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl shadow-primary-200 active:scale-95 flex items-center justify-center space-x-3 group disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                <span>{isSubmitting ? 'Processing...' : 'Request Booking'}</span>
                                {!isSubmitting && <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />}
                            </button>

                            <div className="flex flex-col space-y-3 pt-6 mt-6 border-t border-gray-100">
                                <div className="flex items-center space-x-3 text-gray-500">
                                    <ShieldCheck size={16} className="text-emerald-500" />
                                    <span className="text-xs font-bold uppercase tracking-tight">Secure Payment Later</span>
                                </div>
                                <div className="flex items-center space-x-3 text-gray-500">
                                    <Info size={16} className="text-primary-400" />
                                    <span className="text-xs font-bold uppercase tracking-tight">No card needed to request</span>
                                </div>
                            </div>
                        </div>

                    </aside>
                </div>
            </div>
        </div>
    );
};

export default HotelDetails;
