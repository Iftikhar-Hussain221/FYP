import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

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
                    <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-3xl mx-auto font-light leading-relaxed">
                        Experience the world's most breathtaking destinations with peerless luxury and bespoke service.
                    </p>
                </motion.div>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-8 mt-8"
                >
                    <Link to="/packages" className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 rounded-full font-bold tracking-wide transition-all duration-300 shadow-lg shadow-primary-500/30 flex items-center gap-2 group">
                        Explore Destinations
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link to="/contact" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-full font-bold tracking-wide transition-all duration-300 flex items-center gap-2">
                        Contact Concierge
                    </Link>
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
