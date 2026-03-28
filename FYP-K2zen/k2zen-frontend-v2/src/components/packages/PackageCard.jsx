import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, Star, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUtils';

const PackageCard = ({ pkg }) => {
    const {
        _id,
        title,
        images = [],
        locations = [],
        price,
        duration,
        rating,
        category
    } = pkg;

    return (
        <motion.div
            whileHover={{ y: -10 }}
            className="group bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 flex flex-col h-full"
        >
            {/* Image Container */}
            <div className="relative aspect-[4/3] overflow-hidden">
                <img
                    src={getImageUrl(images[0]?.url || images[0], 'https://images.unsplash.com/photo-1506929113675-80af24d3962b?q=80&w=800&auto=format&fit=crop')}
                    alt={title}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                />

                {/* Badge */}
                <div className="absolute top-4 left-4 flex flex-col space-y-2">
                    {category && (
                        <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-primary-700 text-[10px] font-black uppercase tracking-widest shadow-sm">
                            {category.name || category}
                        </span>
                    )}
                </div>

                {/* Floating Price */}
                <div className="absolute bottom-4 right-4 bg-gray-900/80 backdrop-blur-md text-white px-4 py-2 rounded-2xl border border-white/20 shadow-xl">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter leading-none mb-1">Starting From</p>
                    <p className="text-lg font-black leading-none">PKR {price}</p>
                </div>
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-start justify-between mb-3 leading-tight">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors duration-300">
                        {title}
                    </h3>
                    <div className="flex items-center space-x-1 bg-yellow-50 px-2 py-1 rounded-lg ring-1 ring-yellow-100">
                        <Star size={14} className="text-yellow-500 fill-yellow-500" />
                        <span className="text-xs font-black text-yellow-700">{rating || '4.8'}</span>
                    </div>
                </div>

                <div className="flex items-center space-x-4 text-gray-500 mb-6 text-sm font-light">
                    <div className="flex items-center space-x-1 whitespace-nowrap overflow-hidden text-ellipsis">
                        <MapPin size={16} className="text-primary-500 flex-shrink-0" />
                        <span className="truncate">{locations[0]?.name || 'Global'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <Clock size={16} className="text-primary-500" />
                        <span>{duration || '5 Days'}</span>
                    </div>
                </div>

                <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between">
                    <Link
                        to={`/packages/${_id}`}
                        className="flex items-center space-x-2 text-primary-600 font-bold text-sm hover:underline underline-offset-4"
                    >
                        <span>View Details</span>
                        <ArrowUpRight size={16} />
                    </Link>

                    <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary-600 hover:text-white transition-all duration-300 transform group-hover:bg-primary-500 group-hover:text-white">
                        <PlusIcon size={18} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

const PlusIcon = ({ size }) => (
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
    >
        <path d="M5 12h14"></path>
        <path d="M12 5v14"></path>
    </svg>
);

export default PackageCard;
