import React from 'react';
import { motion } from 'framer-motion';
import { Fuel, Shield, Users, Gauge, ArrowRight, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUtils';

const CarCard = ({ car, listView = false }) => {
    const navigate = useNavigate();
    const {
        _id,
        make,
        model,
        images = [],
        pricePerDay,
        category,
        capacity = { seats: 4, luggage: 2 },
        fuelType,
        transmission,
        rating = 4.9
    } = car;

    if (listView) {
        return (
            <motion.div
                onClick={() => navigate(`/cars/${_id}`)}
                whileHover={{ x: 10 }}
                className="group cursor-pointer bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 flex flex-col md:flex-row h-full md:h-[280px]"
            >
                <div className="md:w-2/5 relative overflow-hidden p-6 bg-gray-50 flex items-center justify-center">
                    <img
                        src={getImageUrl(images[0]?.url || images[0], 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800')}
                        alt={model || 'Car'}
                        className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-4 left-4 flex items-center space-x-1 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full shadow-sm border border-white/40">
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary-600">{category || 'Luxury'}</span>
                    </div>
                </div>

                <div className="md:w-3/5 p-8 flex flex-col text-left">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-2xl font-black text-gray-900 group-hover:text-primary-600 transition-colors duration-300">
                                {make} {model}
                            </h3>
                            <div className="flex items-center space-x-1 mt-1">
                                <Star size={12} className="text-yellow-500 fill-yellow-500" />
                                <span className="text-[10px] font-black text-gray-900">{rating} Verified</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">Price / Day</p>
                            <p className="text-2xl font-black text-gray-900">PKR {pricePerDay}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-4 gap-4 mb-auto">
                        <div className="flex flex-col items-center space-y-1 p-2 bg-gray-50 rounded-xl">
                            <Users size={14} className="text-primary-600" />
                            <span className="text-[9px] font-black uppercase text-gray-500">{capacity?.seats || '4'} seats</span>
                        </div>
                        <div className="flex flex-col items-center space-y-1 p-2 bg-gray-50 rounded-xl">
                            <Fuel size={14} className="text-primary-600" />
                            <span className="text-[9px] font-black uppercase text-gray-500">{fuelType || 'Petrol'}</span>
                        </div>
                        <div className="flex flex-col items-center space-y-1 p-2 bg-gray-50 rounded-xl">
                            <Gauge size={14} className="text-primary-600" />
                            <span className="text-[9px] font-black uppercase text-gray-500">{transmission}</span>
                        </div>
                        <div className="flex flex-col items-center space-y-1 p-2 bg-gray-50 rounded-xl">
                            <Shield size={14} className="text-primary-600" />
                            <span className="text-[9px] font-black uppercase text-gray-500">Insured</span>
                        </div>
                    </div>

                    <div className="flex justify-end mt-4">
                        <Link
                            to={`/cars/${_id}`}
                            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center space-x-2 shadow-lg shadow-primary-100 group-hover:scale-105"
                        >
                            <span>View Details</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            onClick={() => navigate(`/cars/${_id}`)}
            whileHover={{ y: -10 }}
            className="group cursor-pointer bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 flex flex-col h-full"
        >
            <div className="relative aspect-[16/10] overflow-hidden p-6 bg-gray-50">
                <img
                    src={getImageUrl(images[0]?.url || images[0], 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800')}
                    alt={model || 'Car'}
                    className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-700"
                />

                <div className="absolute top-6 left-6 flex items-center space-x-1 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg border border-white/40">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary-600">{category || 'Luxury'}</span>
                </div>

                <div className="absolute top-6 right-6 flex items-center space-x-1 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg border border-white/40">
                    <Star size={12} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-[10px] font-black text-gray-900">{rating}</span>
                </div>
            </div>

            <div className="p-8 flex flex-col flex-grow text-left">
                <h3 className="text-2xl font-black text-gray-900 group-hover:text-primary-600 transition-colors duration-300 mb-6">
                    {make} {model}
                </h3>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="flex items-center space-x-3 text-gray-500">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-primary-50 transition-colors">
                            <Users size={16} className="text-gray-400 group-hover:text-primary-500" />
                        </div>
                        <span className="text-xs font-bold">{capacity?.seats || '4'} Seats</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-500">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-primary-50 transition-colors">
                            <Fuel size={16} className="text-gray-400 group-hover:text-primary-500" />
                        </div>
                        <span className="text-xs font-bold capitalize">{fuelType || 'Electric'}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-500">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-primary-50 transition-colors">
                            <Gauge size={16} className="text-gray-400 group-hover:text-primary-500" />
                        </div>
                        <span className="text-xs font-bold capitalize">{transmission || 'Auto'}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-500">
                        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-primary-50 transition-colors">
                            <Shield size={16} className="text-gray-400 group-hover:text-primary-500" />
                        </div>
                        <span className="text-xs font-bold">Insured</span>
                    </div>
                </div>

                <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">Price / Day</p>
                        <p className="text-2xl font-black text-gray-900">PKR {pricePerDay || '199'}</p>
                    </div>

                    <Link
                        to={`/cars/${_id}`}
                        className="bg-primary-600 hover:bg-primary-700 text-white p-4 rounded-2xl transition-all shadow-lg shadow-primary-100 group-hover:scale-110 active:scale-95"
                    >
                        <ArrowRight size={20} />
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

export default CarCard;
