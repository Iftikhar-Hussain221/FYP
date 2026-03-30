import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    MapPin, Home, Truck, Users, Calendar,
    DollarSign, Plus, X, CheckCircle2, Clock,
    Sparkles, ArrowRight, ShieldCheck, Info,
    ChevronDown, Send, UserCheck
} from 'lucide-react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/api';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/formatters';

const CustomPackage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [options, setOptions] = useState(null);
    const [formData, setFormData] = useState({
        destination: '',
        customLocation: '',
        activities: [],
        accommodation: '',
        transport: 'without_car',
        carType: '',
        duration: {
            startDate: new Date(),
            endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            totalDays: 7,
        },
        numberOfPeople: 1,
        specialRequests: '',
    });

    useEffect(() => {
        fetchOptions();
    }, []);

    const fetchOptions = async () => {
        try {
            const response = await api.get('/user/custom-packages/options');
            setOptions(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch package options');
        } finally {
            setFetching(false);
        }
    };

    const handleDestinationChange = (e) => {
        const value = e.target.value;
        setFormData(prev => ({
            ...prev,
            destination: value,
            customLocation: value === 'other' ? prev.customLocation : '',
        }));
    };

    const handleActivityToggle = (activity) => {
        setFormData(prev => ({
            ...prev,
            activities: prev.activities.includes(activity)
                ? prev.activities.filter(a => a !== activity)
                : [...prev.activities, activity],
        }));
    };

    const handleDateChange = (startDate, endDate) => {
        const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        setFormData(prev => ({
            ...prev,
            duration: {
                startDate,
                endDate,
                totalDays: totalDays > 0 ? totalDays : 1,
            },
        }));
    };

    const handleSubmit = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to submit your custom package request');
            navigate('/login', { state: { from: location } });
            return;
        }

        if (!formData.destination) {
            toast.error('Please select a destination');
            return;
        }
        if (!formData.accommodation) {
            toast.error('Please select accommodation type');
            return;
        }
        if (formData.activities.length === 0) {
            toast.error('Please select at least one activity');
            return;
        }

        setLoading(true);
        try {
            await api.post('/user/custom-packages', formData);
            toast.success('Your dream package request has been submitted!');
            const token = localStorage.getItem('token');
            window.location.href = `http://localhost:5174/user?token=${token}`;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit request');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="pt-32 flex flex-col items-center justify-center min-h-screen">
                <div className="w-20 h-20 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
                <p className="mt-6 text-gray-500 font-medium italic">Crafting your possibilities...</p>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen pt-32 pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-center space-x-3 text-primary-600 mb-4"
                    >
                        <Sparkles size={24} />
                        <span className="font-bold uppercase tracking-widest text-sm">Bespoke Adventures</span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-black text-gray-900 leading-tight mb-6"
                    >
                        Design Your <span className="text-primary-500 italic font-serif font-light">Perfect</span> Journey
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="max-w-2xl mx-auto text-gray-500 text-lg font-light leading-relaxed"
                    >
                        Tell us where you want to go and what you want to do. We'll handle the logistics while you focus on the memories.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Main Form Area */}
                    <div className="lg:col-span-8 space-y-10">
                        {/* Section 1: Destination */}
                        <motion.section
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-gray-50 p-8 md:p-10 rounded-[3rem] border border-gray-100 shadow-sm"
                        >
                            <div className="flex items-center space-x-4 mb-8">
                                <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                    <MapPin size={24} />
                                </div>
                                <h2 className="text-2xl font-black text-gray-900">Where Shall We Go?</h2>
                            </div>

                            <div className="space-y-6">
                                <div className="relative group">
                                    <select
                                        value={formData.destination}
                                        onChange={handleDestinationChange}
                                        className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 appearance-none focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium text-gray-700 cursor-pointer"
                                    >
                                        <option value="">Select a Destination</option>
                                        {options?.destinations?.map(dest => (
                                            <option key={dest.value} value={dest.value}>
                                                {dest.label}
                                            </option>
                                        ))}
                                        <option value="other">Somewhere Else...</option>
                                    </select>
                                    <ChevronDown size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-primary-600 transition-colors" />
                                </div>

                                <AnimatePresence>
                                    {formData.destination === 'other' && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <input
                                                type="text"
                                                placeholder="Type your dream destination..."
                                                value={formData.customLocation}
                                                onChange={(e) => setFormData(prev => ({ ...prev, customLocation: e.target.value }))}
                                                className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium text-gray-700"
                                            />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.section>

                        {/* Section 2: Activities */}
                        <motion.section
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-gray-50 p-8 md:p-10 rounded-[3rem] border border-gray-100 shadow-sm"
                        >
                            <div className="flex items-center space-x-4 mb-8">
                                <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                    <Sparkles size={24} />
                                </div>
                                <h2 className="text-2xl font-black text-gray-900">What's On The Agenda?</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {options?.activities?.map(activity => {
                                    const isSelected = formData.activities.includes(activity.value);
                                    return (
                                        <button
                                            key={activity.value}
                                            type="button"
                                            onClick={() => handleActivityToggle(activity.value)}
                                            className={`flex items-center space-x-4 p-5 rounded-3xl border-2 transition-all duration-300 group
                                                ${isSelected
                                                    ? 'bg-primary-600 border-primary-600 shadow-xl shadow-primary-200'
                                                    : 'bg-white border-white hover:border-primary-100 hover:bg-primary-50/30'}`}
                                        >
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors
                                                ${isSelected ? 'bg-white/20 text-white' : 'bg-primary-50 text-primary-600 group-hover:bg-primary-600 group-hover:text-white'}`}>
                                                <Plus size={18} className={`transition-transform duration-300 ${isSelected ? 'rotate-45' : ''}`} />
                                            </div>
                                            <div className="text-left">
                                                <p className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-gray-900'}`}>{activity.label}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.section>

                        {/* Section 3: Accommodation & Transport */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <motion.section
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-gray-50 p-8 rounded-[3rem] border border-gray-100 shadow-sm"
                            >
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white">
                                        <Home size={20} />
                                    </div>
                                    <h2 className="text-xl font-black text-gray-900">Stay</h2>
                                </div>
                                <div className="space-y-3">
                                    {options?.accommodation?.map(acc => {
                                        const isSelected = formData.accommodation === acc.value;
                                        return (
                                            <button
                                                key={acc.value}
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, accommodation: acc.value }))}
                                                className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all
                                                    ${isSelected ? 'bg-primary-600 border-primary-600 text-white shadow-lg' : 'bg-white border-white hover:border-primary-100'}`}
                                            >
                                                <span className="text-sm font-bold">{acc.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </motion.section>

                            <motion.section
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-gray-50 p-8 rounded-[3rem] border border-gray-100 shadow-sm"
                            >
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white">
                                        <Truck size={20} />
                                    </div>
                                    <h2 className="text-xl font-black text-gray-900">Transport</h2>
                                </div>
                                <div className="flex rounded-2xl bg-white p-1 mb-4">
                                    <button
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, transport: 'with_car' }))}
                                        className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all
                                            ${formData.transport === 'with_car' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-900'}`}
                                    >
                                        With Car
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, transport: 'without_car' }))}
                                        className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all
                                            ${formData.transport === 'without_car' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-900'}`}
                                    >
                                        Own
                                    </button>
                                </div>
                                <AnimatePresence>
                                    {formData.transport === 'with_car' && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="relative group"
                                        >
                                            <select
                                                value={formData.carType}
                                                onChange={(e) => setFormData(prev => ({ ...prev, carType: e.target.value }))}
                                                className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm font-medium text-gray-700 cursor-pointer shadow-sm"
                                            >
                                                <option value="">Select Car Type</option>
                                                {options?.carTypes?.map(car => (
                                                    <option key={car.value} value={car.value}>
                                                        {car.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-primary-600 transition-colors" />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.section>
                        </div>

                        {/* Section 4: Details */}
                        <motion.section
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-gray-50 p-8 md:p-10 rounded-[3rem] border border-gray-100 shadow-sm"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div>
                                    <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center space-x-3">
                                        <Calendar size={20} className="text-primary-600" />
                                        <span>Timeline</span>
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-2">Departure</label>
                                            <div className="relative">
                                                <DatePicker
                                                    selected={formData.duration.startDate}
                                                    onChange={(date) => handleDateChange(date, formData.duration.endDate)}
                                                    className="w-full bg-white border border-white rounded-2xl px-4 py-3 text-sm font-bold shadow-sm focus:ring-2 focus:ring-primary-500/20 outline-none"
                                                    dateFormat="MMM d, yyyy"
                                                    minDate={new Date()}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-2">Return</label>
                                            <div className="relative">
                                                <DatePicker
                                                    selected={formData.duration.endDate}
                                                    onChange={(date) => handleDateChange(formData.duration.startDate, date)}
                                                    className="w-full bg-white border border-white rounded-2xl px-4 py-3 text-sm font-bold shadow-sm focus:ring-2 focus:ring-primary-500/20 outline-none"
                                                    dateFormat="MMM d, yyyy"
                                                    minDate={formData.duration.startDate}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center space-x-3">
                                        <Users size={20} className="text-primary-600" />
                                        <span>Travelers</span>
                                    </h3>
                                    <div className="flex items-center space-x-6 bg-white p-4 rounded-3xl shadow-sm">
                                        <button
                                            onClick={() => setFormData(p => ({ ...p, numberOfPeople: Math.max(1, p.numberOfPeople - 1) }))}
                                            className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors"
                                        >
                                            <X size={16} className="rotate-45" />
                                        </button>
                                        <span className="text-2xl font-black text-gray-900 tabular-nums w-8 text-center">{formData.numberOfPeople}</span>
                                        <button
                                            onClick={() => setFormData(p => ({ ...p, numberOfPeople: Math.min(20, p.numberOfPeople + 1) }))}
                                            className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors"
                                        >
                                            <Plus size={16} />
                                        </button>
                                        <span className="text-xs font-bold text-gray-400">Guests</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-10">
                                <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center space-x-3">
                                    <Info size={20} className="text-primary-600" />
                                    <span>Personal Preferences</span>
                                </h3>
                                <textarea
                                    value={formData.specialRequests}
                                    onChange={(e) => setFormData(prev => ({ ...prev, specialRequests: e.target.value }))}
                                    rows={4}
                                    className="w-full bg-white border border-white rounded-[2rem] px-8 py-6 text-gray-600 font-light placeholder:text-gray-300 focus:ring-2 focus:ring-primary-500/20 outline-none shadow-sm transition-all"
                                    placeholder="Tell us about special occasions, dietary requirements, or specific things you must see..."
                                />
                            </div>
                        </motion.section>
                    </div>

                    {/* Summary Sidebar */}
                    <div className="lg:col-span-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="sticky top-32 glass p-10 rounded-[3.5rem] shadow-2xl border border-white/40 ring-1 ring-gray-900/5"
                        >
                            <h3 className="text-2xl font-black text-gray-900 mb-8">Request Summary</h3>

                            <div className="space-y-4 mb-10 pb-8 border-b border-gray-900/5">
                                <div className="flex justify-between items-center group">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-primary-600 transition-colors">
                                            <MapPin size={16} />
                                        </div>
                                        <span className="text-sm font-bold text-gray-500">Destination</span>
                                    </div>
                                    <span className="text-sm font-black text-gray-900">{options?.destinations?.find(d => d.value === formData.destination)?.label || 'Awaiting Selection'}</span>
                                </div>

                                <div className="flex justify-between items-center group">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-primary-600 transition-colors">
                                            <Calendar size={16} />
                                        </div>
                                        <span className="text-sm font-bold text-gray-500">Duration</span>
                                    </div>
                                    <span className="text-sm font-black text-gray-900">{formData.duration.totalDays} Days</span>
                                </div>

                                <div className="flex justify-between items-center group">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-primary-600 transition-colors">
                                            <Users size={16} />
                                        </div>
                                        <span className="text-sm font-bold text-gray-500">Travelers</span>
                                    </div>
                                    <span className="text-sm font-black text-gray-900">{formData.numberOfPeople} People</span>
                                </div>
                            </div>

                            <div className="space-y-2 mb-10">
                                <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 leading-relaxed">
                                    Submit your request and our luxury concierge will contact you with a personalized itinerary and final pricing.
                                </p>
                                <div className="flex items-center space-x-2 text-primary-600/60 mt-4">
                                    <ShieldCheck size={14} />
                                    <p className="text-[10px] font-bold uppercase tracking-widest leading-none mt-1">24-hour response guarantee</p>
                                </div>
                            </div>

                            <button
                                onClick={handleSubmit}
                                disabled={loading || !formData.destination}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-[0.3em] transition-all duration-300 shadow-2xl shadow-primary-200 active:scale-95 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed group flex items-center justify-center space-x-3"
                            >
                                {loading ? (
                                    <>
                                        <span>Submitting</span>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    </>
                                ) : (
                                    <>
                                        <span>Send Request</span>
                                        <Send size={18} className="group-hover:translate-x-2 transition-transform" />
                                    </>
                                )}
                            </button>

                            <p className="text-[10px] text-gray-400 mt-6 text-center italic font-medium leading-relaxed">
                                Submission of this request is not a commitment to payment.
                            </p>

                            <div className="mt-8 pt-8 border-t border-gray-900/5 space-y-4">
                                <div className="flex items-center space-x-4">
                                    <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                                        <UserCheck size={20} />
                                    </div>
                                    <p className="text-xs font-bold text-gray-600">Dedicated Travel Expert Assigned</p>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                        <Clock size={20} />
                                    </div>
                                    <p className="text-xs font-bold text-gray-600">Bespoke Quotation within 24 Hours</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomPackage;
