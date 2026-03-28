import React from 'react';
import { Search, MapPin, Calendar, Users, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Hero = () => {
    return (
        <section className="relative h-screen w-full overflow-hidden flex items-center justify-center">
            {/* Background with Overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1544735745-b89b5839ad78?q=80&w=2000&auto=format&fit=crop"
                    alt=""
                    className="w-full h-full object-cover scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60"></div>
            </div>

            {/* Hero Content */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                >
                    <span className="inline-block px-4 py-1 rounded-full border border-white/30 text-white/90 text-sm font-medium backdrop-blur-sm mb-6 uppercase tracking-widest bg-white/5">
                        Discover the extraordinary
                    </span>
                    <h1 className="text-4xl md:text-6xl lg:text-8xl font-black text-white mb-8 leading-[1.1] tracking-tight text-shadow-lg">
                        Elevate Your <span className="text-primary-400">Travel</span> <br />
                        To New <span className="italic font-serif font-light text-white/90">Heights</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-3xl mx-auto font-light leading-relaxed">
                        Experience the world's most breathtaking destinations with peerless luxury and bespoke service.
                    </p>
                </motion.div>

                {/* Search Bar Widget */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                    className="max-w-5xl mx-auto glass p-3 md:p-4 rounded-2xl md:rounded-3xl shadow-2xl ring-1 ring-white/20"
                >
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                        {/* Location */}
                        <div className="flex items-center space-x-3 px-4 py-3 md:border-r border-gray-100 group">
                            <div className="p-2 bg-primary-50 rounded-lg group-hover:bg-primary-100 transition-colors duration-300">
                                <MapPin className="text-primary-600" size={20} />
                            </div>
                            <div className="text-left flex-1">
                                <p className="text-xs uppercase text-gray-400 font-bold tracking-tighter">Location</p>
                                <input
                                    type="text"
                                    placeholder="Where to?"
                                    className="w-full bg-transparent text-gray-900 placeholder:text-gray-500 focus:outline-none font-medium text-sm"
                                />
                            </div>
                        </div>

                        {/* Date */}
                        <div className="flex items-center space-x-3 px-4 py-3 md:border-r border-gray-100 group">
                            <div className="p-2 bg-primary-50 rounded-lg group-hover:bg-primary-100 transition-colors duration-300">
                                <Calendar className="text-primary-600" size={20} />
                            </div>
                            <div className="text-left flex-1">
                                <p className="text-xs uppercase text-gray-400 font-bold tracking-tighter">Date</p>
                                <input
                                    type="text"
                                    placeholder="Pick a date"
                                    className="w-full bg-transparent text-gray-900 placeholder:text-gray-500 focus:outline-none font-medium text-sm"
                                />
                            </div>
                        </div>

                        {/* Guests */}
                        <div className="flex items-center space-x-3 px-4 py-3 md:border-r border-gray-100 group">
                            <div className="p-2 bg-primary-50 rounded-lg group-hover:bg-primary-100 transition-colors duration-300">
                                <Users className="text-primary-600" size={20} />
                            </div>
                            <div className="text-left flex-1">
                                <p className="text-xs uppercase text-gray-400 font-bold tracking-tighter">Travelers</p>
                                <select className="w-full bg-transparent text-gray-900 focus:outline-none font-medium text-sm cursor-pointer appearance-none">
                                    <option>2 Guests</option>
                                    <option>1 Guest</option>
                                    <option>3 Guests</option>
                                    <option>4+ Guests</option>
                                </select>
                            </div>
                        </div>

                        {/* Search Button */}
                        <div className="px-2">
                            <button className="w-full flex items-center justify-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white py-4 md:py-3 px-6 rounded-xl md:rounded-2xl transition-all duration-300 shadow-lg shadow-primary-200 active:scale-95 group">
                                <span className="font-bold">Search</span>
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Scroll Indicator */}
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden md:block"
                >
                    <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center p-1">
                        <div className="w-1 h-2 bg-white/60 rounded-full"></div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Hero;
