import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, X, Instagram, Share2, Camera, MapPin } from 'lucide-react';

const Gallery = () => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [activeFilter, setActiveFilter] = useState('All');

    const filters = ['All', 'Nature', 'Luxury Stays', 'Adventure', 'Culture', 'Wildlife'];

    const photos = [
        { id: 1, url: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=800', category: 'Nature', title: 'Maldives Crystal Waters', location: 'Maldives' },
        { id: 2, url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=800', category: 'Luxury Stays', title: 'Overwater Villa Entrance', location: 'Bora Bora' },
        { id: 3, url: 'https://images.unsplash.com/photo-1531210483974-4f8c1f33fd35?q=80&w=800', category: 'Adventure', title: 'Swiss Alpine Trekking', location: 'Switzerland' },
        { id: 4, url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800', category: 'Culture', title: 'Kyoto Zen Temples', location: 'Japan' },
        { id: 5, url: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=800', category: 'Adventure', title: 'Desert Safari Sunset', location: 'Dubai' },
        { id: 6, url: 'https://images.unsplash.com/photo-1506929113675-80af24d3962b?q=80&w=800', category: 'Nature', title: 'Tropical Rainforest Canopy', location: 'Costa Rica' },
        { id: 7, url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=800', category: 'Luxury Stays', title: 'Safari Lounge at Dusk', location: 'Tanzania' },
        { id: 8, url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800', category: 'Adventure', title: 'Fjord Expedition', location: 'Norway' },
        { id: 9, url: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?q=80&w=800', category: 'Culture', title: 'Venetian Canal Serenity', location: 'Italy' },
    ];

    const filteredPhotos = activeFilter === 'All'
        ? photos
        : photos.filter(p => p.category === activeFilter);

    return (
        <div className="pt-32 pb-24 bg-white min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Gallery Header */}
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary-600"
                    >
                        <Camera size={32} />
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-7xl font-black text-gray-900 leading-tight mb-6"
                    >
                        The K2Zen <br /> <span className="text-primary-500 font-serif italic font-light lowercase">visual journey.</span>
                    </motion.h1>
                    <p className="text-gray-500 max-w-2xl mx-auto text-lg font-light leading-relaxed mb-12">
                        Explore our curated collection of moments captured across the world's most exclusive destinations. Every frame tells a story of discovery and luxury.
                    </p>

                    {/* Filter Bar */}
                    <div className="flex flex-wrap justify-center gap-4 mb-16">
                        {filters.map(filter => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`px-8 py-3 rounded-2xl transition-all text-xs font-black uppercase tracking-[0.2em] ${activeFilter === filter ? 'bg-primary-950 text-primary-300 shadow-xl' : 'bg-gray-50 text-gray-400 hover:text-gray-900'}`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Masonry-like Grid */}
                <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
                    {filteredPhotos.map((photo) => (
                        <motion.div
                            layout
                            key={photo.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="relative group cursor-pointer rounded-[2.5rem] overflow-hidden break-inside-avoid shadow-sm hover:shadow-2xl transition-all duration-500"
                            onClick={() => setSelectedImage(photo)}
                        >
                            <img
                                src={photo.url}
                                className="w-full h-auto object-cover transform transition-transform duration-700 group-hover:scale-110"
                                alt={photo.title}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="absolute bottom-8 left-8 text-left translate-y-4 group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100">
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary-400 mb-2">{photo.category}</p>
                                <h3 className="text-xl font-black text-white mb-2">{photo.title}</h3>
                                <div className="flex items-center space-x-2 text-white/60 text-xs">
                                    <MapPin size={12} />
                                    <span>{photo.location}</span>
                                </div>
                            </div>
                            <div className="absolute top-8 right-8 w-12 h-12 rounded-full glass flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100">
                                <Maximize2 size={20} className="text-white" />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Social Teaser */}
                <div className="mt-32 border-t border-gray-100 pt-32 text-center">
                    <div className="flex items-center justify-center space-x-2 text-primary-600 font-black uppercase tracking-widest text-xs mb-6">
                        <Instagram size={18} />
                        <span>Join our community</span>
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 mb-10">Follow the #K2ZenExperience</h2>
                    <div className="flex justify-center flex-wrap gap-4">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="w-24 h-24 md:w-32 md:h-32 rounded-3xl overflow-hidden grayscale hover:grayscale-0 transition-all duration-500 cursor-pointer border border-gray-100 shadow-sm">
                                <img src={`https://images.unsplash.com/photo-1544735745-b89b5839ad78?q=30&w=400&u=${i + 20}`} className="w-full h-full object-cover" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Fullscreen Lightbox */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-10"
                        onClick={() => setSelectedImage(null)}
                    >
                        <button className="absolute top-10 right-10 w-16 h-16 glass rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all z-[110]">
                            <X size={32} />
                        </button>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative max-w-6xl w-full h-full flex flex-col items-center justify-center"
                            onClick={e => e.stopPropagation()}
                        >
                            <img
                                src={selectedImage.url}
                                className="max-w-full max-h-[80vh] object-contain rounded-3xl shadow-2xl"
                                alt={selectedImage.title}
                            />
                            <div className="mt-10 text-center w-full max-w-2xl">
                                <p className="text-primary-400 font-black text-xs uppercase tracking-[0.3em] mb-4">{selectedImage.category}</p>
                                <h2 className="text-3xl md:text-5xl font-black text-white mb-6 leading-tight">{selectedImage.title}</h2>
                                <div className="flex items-center justify-center space-x-8">
                                    <div className="flex items-center space-x-2 text-white/60 font-medium">
                                        <MapPin size={18} className="text-primary-500" />
                                        <span>{selectedImage.location}</span>
                                    </div>
                                    <button className="flex items-center space-x-2 text-white font-black uppercase text-xs tracking-widest hover:text-primary-400 transition-colors">
                                        <Share2 size={18} />
                                        <span>Share Moment</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Gallery;
