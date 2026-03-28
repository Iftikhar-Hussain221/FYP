import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, MessageSquare, User, Globe, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/api';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.post('/contacts', formData);
            if (response.data.success) {
                toast.success('Message sent successfully! We will get back to you soon.');
                setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    subject: '',
                    message: ''
                });
            }
        } catch (error) {
            console.error('Error submitting contact form:', error);
            toast.error(error.response?.data?.message || 'Failed to send message. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pt-24 min-h-screen bg-gray-50">
            {/* Hero Section */}
            <section className="relative py-20 bg-gray-900 overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop')] bg-cover bg-center opacity-20 transform scale-110"></div>
                <div className="absolute inset-0 bg-gradient-to-b from-gray-900/50 via-gray-900 to-gray-50"></div>
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <h1 className="text-5xl md:text-7xl font-black text-white mb-6 font-heading tracking-tight">
                            Get in <span className="text-primary-500">Touch</span>
                        </h1>
                        <p className="text-xl text-gray-300 max-w-2xl mx-auto font-light leading-relaxed">
                            Have questions about our luxury tours or need a custom itinerary? Our travel experts are here to craft your perfect escape.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="py-20 -mt-20 relative z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Contact Information */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="lg:col-span-1 space-y-6"
                        >
                            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-gray-200/50">
                                <h3 className="text-2xl font-bold text-gray-900 mb-8 font-heading">Contact Details</h3>
                                
                                <div className="space-y-8">
                                    <div className="flex items-start space-x-4">
                                        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600 flex-shrink-0">
                                            <MapPin size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Office</p>
                                            <p className="text-gray-700 font-medium">123 Luxury Avenue, Paradise Valley, CA 90210, USA</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start space-x-4">
                                        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600 flex-shrink-0">
                                            <Phone size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Phone</p>
                                            <p className="text-gray-700 font-medium">+1 (555) 123-4567</p>
                                            <p className="text-gray-500 text-sm italic">Available 24/7 for premium guests</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start space-x-4">
                                        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600 flex-shrink-0">
                                            <Mail size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Email</p>
                                            <p className="text-gray-700 font-medium font-heading">concierge@k2zen.com</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-12 pt-8 border-t border-gray-50">
                                    <h4 className="text-lg font-bold text-gray-900 mb-4">Follow Our Journey</h4>
                                    <div className="flex space-x-4">
                                        {['Instagram', 'Twitter', 'Facebook'].map((social) => (
                                            <a key={social} href="#" className="w-10 h-10 rounded-xl bg-gray-900 flex items-center justify-center text-white hover:bg-primary-600 transition-colors shadow-lg shadow-gray-200">
                                                <Globe size={18} />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Trust Card */}
                            <div className="bg-primary-600 rounded-3xl p-8 text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-white/20 transition-all"></div>
                                <h4 className="text-xl font-bold mb-4 font-heading">Need Help Right Now?</h4>
                                <p className="text-primary-100 mb-6 font-light">Join our live chat and speak with a travel architect immediately.</p>
                                <button className="w-full bg-white text-primary-600 font-bold py-4 rounded-2xl flex items-center justify-center space-x-2 hover:bg-primary-50 transition-colors group">
                                    <span>Start Live Chat</span>
                                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </motion.div>

                        {/* Contact Form */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="lg:col-span-2"
                        >
                            <div className="bg-white rounded-3xl p-8 md:p-12 border border-gray-100 shadow-2xl shadow-gray-200/50 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-2 bg-primary-500"></div>
                                
                                <div className="mb-12">
                                    <h3 className="text-4xl font-bold text-gray-900 mb-4 font-heading">Send a Message</h3>
                                    <p className="text-gray-500">Share your vision, and we'll handle the logistics.</p>
                                </div>

                                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-600 flex items-center gap-2">
                                            <User size={14} className="text-primary-500" /> Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            placeholder="John Doe"
                                            className="w-full bg-gray-50 border-0 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-primary-500 transition-all placeholder:text-gray-300"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-600 flex items-center gap-2">
                                            <Mail size={14} className="text-primary-500" /> Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            placeholder="john@example.com"
                                            className="w-full bg-gray-50 border-0 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-primary-500 transition-all placeholder:text-gray-300"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-600 flex items-center gap-2">
                                            <Phone size={14} className="text-primary-500" /> Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="+1 (555) 000-0000"
                                            className="w-full bg-gray-50 border-0 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-primary-500 transition-all placeholder:text-gray-300"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-600 flex items-center gap-2">
                                            <Send size={14} className="text-primary-500" /> Subject
                                        </label>
                                        <select
                                            name="subject"
                                            value={formData.subject}
                                            onChange={handleChange}
                                            required
                                            className="w-full bg-gray-50 border-0 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-primary-500 transition-all"
                                        >
                                            <option value="">Select a reason</option>
                                            <option value="General Inquiry">General Inquiry</option>
                                            <option value="Luxury Booking">Luxury Booking</option>
                                            <option value="Custom Itinerary">Custom Itinerary</option>
                                            <option value="Partnership">Partnership</option>
                                            <option value="Support">Support</option>
                                        </select>
                                    </div>

                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-sm font-bold text-gray-600 flex items-center gap-2">
                                            <MessageSquare size={14} className="text-primary-500" /> Your Message
                                        </label>
                                        <textarea
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            required
                                            rows={6}
                                            placeholder="Tell us about your dream adventure..."
                                            className="w-full bg-gray-50 border-0 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-primary-500 transition-all placeholder:text-gray-300 resize-none"
                                        />
                                    </div>

                                    <div className="md:col-span-2 pt-4">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="w-full bg-gray-900 text-white font-black py-5 rounded-3xl flex items-center justify-center space-x-3 hover:bg-primary-600 transition-all duration-300 shadow-xl shadow-gray-200/50 disabled:opacity-70 group overflow-hidden relative"
                                        >
                                            <span className="relative z-10 transition-transform group-hover:-translate-y-12 duration-500">
                                                {loading ? 'Sending Message...' : 'Begin Inquiry'}
                                            </span>
                                            <span className="absolute bottom-0 translate-y-12 group-hover:-translate-y-5 transition-transform duration-500 z-10 font-heading text-lg">
                                                Let's Go!
                                            </span>
                                            {!loading && <Send size={20} className="relative z-10 group-hover:rotate-12 transition-transform" />}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
