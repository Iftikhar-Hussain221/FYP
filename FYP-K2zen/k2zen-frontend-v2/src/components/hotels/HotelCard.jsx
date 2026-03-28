import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Star, Building, Wifi, Coffee, Utensils, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUtils';

const HotelCard = ({ hotel }) => {
    const {
        _id,
        name,
        images = [],
        location = {},
        rooms = [],
        starRating,
        rating,
        amenities = []
    } = hotel;

    return (
        <motion.div
            whileHover={{ y: -10 }}
            className="group bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 flex flex-col h-full"
        >
            {/* Image Container */}
            <div className="relative aspect-[16/10] overflow-hidden">
                <img
                    src={getImageUrl(images[0]?.url || images[0], 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800')}
                    alt={name}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                />

                {/* Rating Badge */}
                <div className="absolute top-4 left-4 flex items-center space-x-1 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg border border-white/40">
                    <Star size={14} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-xs font-black text-gray-900">{starRating || rating || '5.0'}</span>
                </div>

                {/* Floating Price */}
                <div className="absolute bottom-4 right-4 bg-primary-600 text-white px-5 py-2.5 rounded-2xl shadow-2xl border border-white/20">
                    <p className="text-[10px] text-primary-100 font-bold uppercase tracking-tighter leading-none mb-1">From / Night</p>
                    <p className="text-xl font-black leading-none">PKR {rooms[0]?.pricePerNight || '299'}</p>
                </div>
            </div>

            {/* Content */}
            <div className="p-8 flex flex-col flex-grow text-left">
                <div className="flex items-start justify-between mb-4">
                    <h3 className="text-2xl font-black text-gray-900 group-hover:text-primary-600 transition-colors duration-300 leading-tight">
                        {name}
                    </h3>
                </div>

                <div className="flex items-center space-x-2 text-gray-500 mb-6 text-sm font-medium">
                    <MapPin size={16} className="text-primary-500" />
                    <span>{location.city || 'Exclusive Area'}, {location.country || 'Global'}</span>
                </div>

                <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between">
                    <Link
                        to={`/hotels/${_id}`}
                        className="flex items-center space-x-2 text-primary-600 font-black text-sm hover:underline underline-offset-8 group/link"
                    >
                        <span>Reserve Room</span>
                        <ArrowUpRight size={18} className="group-hover/link:translate-x-1 group-hover/link:-translate-y-1 transition-transform" />
                    </Link>

                    <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                                <img src={`https://i.pravatar.cc/150?u=${i + 10}`} alt="user" />
                            </div>
                        ))}
                        <div className="w-8 h-8 rounded-full border-2 border-white bg-primary-100 flex items-center justify-center text-[10px] font-black text-primary-600">
                            +12
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default HotelCard;
