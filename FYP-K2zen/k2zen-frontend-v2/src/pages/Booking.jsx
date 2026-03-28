import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { Calendar, Users, Mail, Phone, User, CreditCard, ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUtils';

const Booking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [pkg, setPkg] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingData, setBookingData] = useState({
        fullName: '',
        email: '',
        phone: '',
        startDate: '',
        numberOfPeople: 1,
        specialRequests: '',
        paymentMethod: 'cash' // Defaulting to Cash as requested
    });

    useEffect(() => {
        const fetchPackage = async () => {
            try {
                const response = await api.get(`/packages/${id}`);
                setPkg(response.data.data);
            } catch (error) {
                console.error('Error fetching package:', error);
                toast.error('Failed to load package details');
                navigate('/packages');
            } finally {
                setLoading(false);
            }
        };
        fetchPackage();
    }, [id, navigate]);

    const handleInviteChange = (e) => {
        const { name, value } = e.target;
        setBookingData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const loadingToast = toast.loading('Processing your booking...');
        
        try {
            // Check if user is logged in (token exist in localStorage/api header)
            const token = localStorage.getItem('token');
            if (!token) {
                toast.dismiss(loadingToast);
                toast.error('Please login to book a package');
                // You might want to save current path to redirect back after login
                return;
            }

            const payload = {
                bookingType: 'package',
                itemId: id,
                bookingDetails: {
                    startDate: bookingData.startDate,
                    numberOfPeople: parseInt(bookingData.numberOfPeople),
                },
                contactInfo: {
                    fullName: bookingData.fullName,
                    email: bookingData.email,
                    phone: bookingData.phone
                },
                specialRequests: bookingData.specialRequests,
                paymentMethod: 'cash'
            };

            const response = await api.post('/user/bookings', payload);
            
            toast.dismiss(loadingToast);
            toast.success('Adventure Booked! Your booking has been recorded.');
            window.location.href = `http://localhost:5175/user?token=${token}`;
            
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Booking Error:', error);
            const message = error.response?.data?.message || 'Failed to process booking. Make sure you are logged in as a user.';
            toast.error(message);
        }
    };

    if (loading) return (
        <div className="pt-32 flex justify-center items-center min-h-[60vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
    );

    // Fixed Price Logic
    const taxAmount = pkg.price * 0.05;
    const totalAmount = pkg.price + taxAmount;

    return (
        <div className="pt-32 pb-24 bg-gray-50 min-h-screen">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center space-x-2 text-gray-500 hover:text-primary-600 transition-colors mb-8 font-bold text-sm uppercase tracking-widest"
                >
                    <ChevronLeft size={20} />
                    <span>Back to Details</span>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Booking Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-sm border border-gray-100">
                            <h1 className="text-3xl font-black text-gray-900 mb-2">Book Your <span className="text-primary-600">Adventure</span></h1>
                            <p className="text-gray-500 mb-10 font-medium">Complete the form below to secure your spot. Payment will be handled via **Cash**.</p>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* Personal Info */}
                                <div className="space-y-6">
                                    <h3 className="text-sm font-black uppercase tracking-widest text-primary-600 mb-4 inline-block bg-primary-50 px-4 py-1 rounded-full">Personal Details</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input 
                                                    required
                                                    type="text"
                                                    name="fullName"
                                                    value={bookingData.fullName}
                                                    onChange={handleInviteChange}
                                                    placeholder="John Doe"
                                                    className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Email Address</label>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input 
                                                    required
                                                    type="email"
                                                    name="email"
                                                    value={bookingData.email}
                                                    onChange={handleInviteChange}
                                                    placeholder="john@example.com"
                                                    className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Phone Number</label>
                                            <div className="relative">
                                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input 
                                                    required
                                                    type="tel"
                                                    name="phone"
                                                    value={bookingData.phone}
                                                    onChange={handleInviteChange}
                                                    placeholder="+92 300 1234567"
                                                    className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Trip Details */}
                                <div className="space-y-6">
                                    <h3 className="text-sm font-black uppercase tracking-widest text-primary-600 mb-4 inline-block bg-primary-50 px-4 py-1 rounded-full">Trip Configuration</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Start Date</label>
                                            <div className="relative">
                                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input 
                                                    required
                                                    type="date"
                                                    name="startDate"
                                                    value={bookingData.startDate}
                                                    onChange={handleInviteChange}
                                                    className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Number of Guests</label>
                                            <div className="relative">
                                                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input 
                                                    required
                                                    type="number"
                                                    min="1"
                                                    name="numberOfPeople"
                                                    value={bookingData.numberOfPeople}
                                                    onChange={handleInviteChange}
                                                    className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Special Requests</label>
                                        <textarea 
                                            name="specialRequests"
                                            value={bookingData.specialRequests}
                                            onChange={handleInviteChange}
                                            rows="4"
                                            placeholder="Tell us about any dietary requirements, room preferences, or special occasions..."
                                            className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-primary-500 font-medium resize-none"
                                        ></textarea>
                                    </div>
                                </div>

                                {/* Payment Info Mockup */}
                                <div className="p-6 rounded-3xl bg-amber-50 border border-amber-100 flex items-start space-x-4">
                                    <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white shrink-0">
                                        <CreditCard size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-black text-amber-900 text-sm">Payment Method: Cash</h4>
                                        <p className="text-amber-700 text-xs mt-1 font-medium">Please pay the total amount at the start of your journey or as coordinated with our team.</p>
                                    </div>
                                </div>

                                <button 
                                    type="submit"
                                    className="w-full bg-primary-600 hover:bg-primary-700 text-white py-5 rounded-[1.5rem] font-black text-lg transition-all shadow-xl shadow-primary-100 flex items-center justify-center space-x-3"
                                >
                                    <span>Confirm Booking</span>
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-32 space-y-8">
                            <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-gray-100">
                                <div className="h-40 overflow-hidden">
                                    <img 
                                        src={getImageUrl(pkg.featuredImage?.url || pkg.images?.[0]?.url || pkg.images?.[0])} 
                                        alt={pkg.title}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="p-8">
                                    <h2 className="text-xl font-black text-gray-900 mb-2">{pkg.title}</h2>
                                    <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-6">{pkg.destination}</p>
                                    
                                    <div className="space-y-4 pt-6 border-t border-gray-50">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 font-medium">Fixed Package price</span>
                                            <span className="text-gray-900 font-black">PKR {pkg.price}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 font-medium">Service Fee (5%)</span>
                                            <span className="text-gray-900 font-black">PKR {taxAmount.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between pt-4 border-t border-gray-50">
                                            <span className="text-lg font-black text-gray-900">Total</span>
                                            <span className="text-2xl font-black text-primary-600">PKR {totalAmount.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-primary-600 rounded-[2rem] p-8 text-white shadow-2xl shadow-primary-200">
                                <h4 className="text-lg font-black mb-2">Why book with us?</h4>
                                <ul className="space-y-3">
                                    <li className="flex items-center space-x-2 text-xs font-bold">
                                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                        <span>Instant Confirmation</span>
                                    </li>
                                    <li className="flex items-center space-x-2 text-xs font-bold">
                                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                        <span>Best Price Guarantee</span>
                                    </li>
                                    <li className="flex items-center space-x-2 text-xs font-bold">
                                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                        <span>24/7 Concierge Support</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Booking;
