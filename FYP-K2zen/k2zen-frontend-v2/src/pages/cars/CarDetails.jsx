import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/api';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import {
    Users, Fuel, Gauge, Shield, Zap,
    Settings, Key, Smartphone, MapPin,
    ChevronRight, Calendar, Info, Heart, Share2, ArrowLeft, Star
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getImageUrl } from '../../utils/imageUtils';

const CarDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated } = useAuth();
    const [car, setCar] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [bookingData, setBookingData] = useState({
        startDate: '',
        endDate: '',
        withDriver: false
    });
    const [bookingLoading, setBookingLoading] = useState(false);

    useEffect(() => {
        const fetchCar = async () => {
            try {
                const response = await api.get(`/public/cars/${id}`);
                setCar(response.data.data);
            } catch (error) {
                console.error('Error fetching car details:', error);
                toast.error('Failed to load vehicle details');
            } finally {
                setLoading(false);
            }
        };
        fetchCar();
    }, [id]);

    const calculateDays = () => {
        if (!bookingData.startDate || !bookingData.endDate) return 1;
        const start = new Date(bookingData.startDate);
        const end = new Date(bookingData.endDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays || 1;
    };

    const handleBooking = async () => {
        if (!bookingData.startDate || !bookingData.endDate) {
            toast.error('Please select start and end dates');
            return;
        }

        if (!isAuthenticated) {
            toast.error('Please login to reserve a vehicle');
            navigate('/login', { state: { from: location } });
            return;
        }

        setBookingLoading(true);
        try {
            const days = calculateDays();
            const response = await api.post('/user/bookings', {
                bookingType: 'car',
                itemId: id,
                bookingDetails: {
                    startDate: bookingData.startDate,
                    endDate: bookingData.endDate,
                    numberOfDays: days,
                    withDriver: bookingData.withDriver
                }
            });

            if (response.data.success) {
                toast.success('Reservation request submitted successfully!');
                const token = localStorage.getItem('token');
                window.location.href = `http://localhost:5175/user?token=${token}`;
            }
        } catch (error) {
            console.error('Booking error:', error);
            toast.error(error.response?.data?.message || 'Failed to submit reservation');
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="pt-40 flex flex-col items-center justify-center min-h-screen">
                <div className="w-20 h-20 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin"></div>
                <p className="mt-6 text-gray-400 font-black uppercase tracking-[0.3em] text-[10px]">Powering Up...</p>
            </div>
        );
    }

    if (!car) {
        return (
            <div className="pt-40 text-center py-24 min-h-screen">
                <h2 className="text-4xl font-black mb-8">Vehicle Undiscovered</h2>
                <button onClick={() => navigate('/cars')} className="luxury-button">Back to Fleet</button>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-[1600px] mx-auto pt-32 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row items-stretch gap-10">
                    {/* Immersive Vehicle Stage */}
                    <div className="lg:w-3/5 bg-gray-50 rounded-[4rem] p-10 md:p-20 relative overflow-hidden flex items-center justify-center min-h-[500px]">
                        <motion.img
                            key={activeImageIndex}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5 }}
                            src={getImageUrl(car.images[activeImageIndex], 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1000')}
                            className="w-full h-auto max-h-[400px] object-contain relative z-10"
                            alt={car.model}
                        />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[15vw] font-black text-gray-100 select-none uppercase z-0 opacity-40">
                            {car.make || 'ELITE'}
                        </div>

                        <button onClick={() => navigate('/cars')} className="absolute top-10 left-10 flex items-center space-x-3 bg-white px-6 py-3 rounded-2xl shadow-sm border border-gray-100 hover:border-primary-500 transition-all font-black text-xs uppercase tracking-widest z-20">
                            <ArrowLeft size={18} className="text-primary-600" />
                            <span>The Fleet</span>
                        </button>

                        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-4 z-20 overflow-x-auto max-w-full px-4 pb-2 scrollbar-hide">
                            {car.images.map((img, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setActiveImageIndex(i)}
                                    className={`w-16 h-12 md:w-20 md:h-16 rounded-xl overflow-hidden cursor-pointer transition-all border-2 ${activeImageIndex === i ? 'border-primary-600 shadow-lg' : 'border-white/50 group-hover:border-white'}`}
                                >
                                    <img src={getImageUrl(img)} className="w-full h-full object-cover" alt={`view ${i + 1}`} />
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Config & Booking */}
                    <div className="lg:w-2/5 flex flex-col pt-10 text-left">
                        <div className="mb-10">
                            <div className="flex flex-wrap items-center gap-4 mb-6">
                                <span className="px-4 py-1.5 rounded-full bg-primary-950 text-primary-300 text-[10px] font-black uppercase tracking-[0.2em] leading-none">
                                    {car.category || 'Luxury Sport'}
                                </span>
                                <div className="flex items-center space-x-1 text-yellow-500 font-black text-[10px] uppercase tracking-widest bg-yellow-50 px-4 py-1.5 rounded-full ring-1 ring-yellow-100">
                                    <Star size={14} className="fill-yellow-500" />
                                    <span>{car.rating || '5.0'} Verified</span>
                                </div>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-gray-900 leading-tight mb-6">
                                {car.make} {car.model}
                            </h1>
                            <p className="text-gray-500 text-lg font-light leading-relaxed max-w-md">
                                {car.description || 'The pinnacle of engineering meets uncompromising comfort. A masterpiece of movement, designed for the truly discerning traveler.'}
                            </p>
                            {car.location?.city && (
                                <div className="flex items-center space-x-2 text-gray-400 mt-4">
                                    <MapPin size={18} />
                                    <span className="text-sm font-bold uppercase tracking-widest">{car.location.city}, {car.location.address}</span>
                                </div>
                            )}
                        </div>

                        {/* Specs Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-12">
                            {[
                                { icon: Users, label: 'Capacity', val: `${car.capacity?.seats || '4'} Seats` },
                                { icon: Zap, label: 'Fuel Type', val: car.fuelType || 'Petrol' },
                                { icon: Gauge, label: 'Transmission', val: car.transmission || 'Auto' },
                                { icon: Fuel, label: 'Luggage', val: `${car.capacity?.luggage || '2'} Bags` },
                                { icon: Settings, label: 'Year', val: car.year || '2024' },
                                { icon: Shield, label: 'Protection', val: 'Full Coverage' }
                            ].map((s, i) => (
                                <div key={i} className="bg-gray-50 border border-gray-100 p-5 rounded-3xl hover:border-primary-200 transition-colors">
                                    <s.icon className="text-primary-600 mb-3" size={24} />
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 leading-none">{s.label}</p>
                                    <p className="text-sm font-black text-gray-900 leading-none">{s.val}</p>
                                </div>
                            ))}
                        </div>

                         {/* Booking Section */}
                        <div className="mt-auto bg-gray-50 p-8 rounded-[3.5rem] border border-gray-100 flex flex-col gap-8 shadow-sm">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Pickup Date</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            value={bookingData.startDate}
                                            onChange={(e) => setBookingData({ ...bookingData, startDate: e.target.value })}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 text-xs font-bold outline-none focus:ring-2 focus:ring-primary-500 transition-all cursor-pointer"
                                        />
                                        <Calendar size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Return Date</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            value={bookingData.endDate}
                                            onChange={(e) => setBookingData({ ...bookingData, endDate: e.target.value })}
                                            min={bookingData.startDate || new Date().toISOString().split('T')[0]}
                                            className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 text-xs font-bold outline-none focus:ring-2 focus:ring-primary-500 transition-all cursor-pointer"
                                        />
                                        <Calendar size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>

                            <label className="flex items-center space-x-4 cursor-pointer group bg-white p-4 rounded-2xl border border-gray-100 hover:border-primary-200 transition-all">
                                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${bookingData.withDriver ? 'bg-primary-600 border-primary-600' : 'border-gray-200'}`}>
                                    {bookingData.withDriver && <Zap size={14} className="text-white" />}
                                </div>
                                <input
                                    type="checkbox"
                                    className="hidden"
                                    checked={bookingData.withDriver}
                                    onChange={(e) => setBookingData({ ...bookingData, withDriver: e.target.checked })}
                                />
                                <span className="text-xs font-black uppercase tracking-widest text-gray-600 group-hover:text-primary-600 transition-colors">Include Professional Chauffeur</span>
                            </label>

                            <div className="bg-primary-600 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="text-left relative z-10">
                                    <p className="text-primary-200 font-black text-[10px] uppercase tracking-widest mb-1 leading-none">Total for {calculateDays()} days</p>
                                    <p className="text-4xl font-black leading-none tracking-tight">PKR {Number(car.pricePerDay || 0) * calculateDays()}</p>
                                </div>
                                <button
                                    onClick={handleBooking}
                                    disabled={bookingLoading}
                                    className="w-full md:w-auto bg-white text-primary-900 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-50 transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:scale-100 relative z-10 flex items-center justify-center space-x-2"
                                >
                                    <span>{bookingLoading ? 'Requesting...' : 'Complete Reservation'}</span>
                                    {!bookingLoading && <ChevronRight size={16} />}
                                </button>
                                <div className="absolute top-0 right-0 w-48 h-48 bg-primary-500 rounded-full blur-[60px] -mr-24 -mt-24"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {car.features?.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 border-t border-gray-100">
                    <div className="flex items-center space-x-2 text-primary-600 font-black uppercase tracking-widest text-xs mb-12">
                        <Zap size={18} />
                        <span>Vehicle Features & Amenities</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {car.features.map((feature, i) => (
                            <div key={i} className="flex items-center space-x-4 bg-gray-50 p-6 rounded-[2rem] border border-gray-100">
                                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-700">{feature}</span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-left border-t border-gray-100">
                <div className="flex items-center space-x-2 text-primary-600 font-black uppercase tracking-widest text-xs mb-8">
                    <Smartphone size={18} />
                    <span>Smart Access Technology</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {[
                        { title: 'Digital Keyflow', desc: 'Unlock and start your vehicle directly from our mobile application.' },
                        { icon: MapPin, title: 'Real-time Concierge', desc: 'Live GPS navigation with curated destination recommendations.' },
                        { title: 'Elite Lounge Access', desc: 'Complimentary premium parking & lounge access at major airports.' },
                        { title: 'Bespoke Delivery', desc: 'We deliver your vehicle to your exact location, wherever you are.' }
                    ].map((f, i) => (
                        <div key={i}>
                            <h4 className="text-xl font-black text-gray-900 mb-4">{f.title}</h4>
                            <p className="text-gray-500 font-light text-sm leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default CarDetails;
