import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/api';
import PackageCard from '../components/packages/PackageCard';
import { Filter, Search, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

const PackageListing = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('grid');
    const [searchParams] = useSearchParams();
    const [filters, setFilters] = useState({
        city: searchParams.get('city') || '',
        category: '',
        minPrice: '',
        maxPrice: '',
        rating: ''
    });

    useEffect(() => {
        // If the URL changes (e.g. user clicked another navbar destination), update local filter state
        const cityParam = searchParams.get('city');
        if (cityParam !== null && cityParam !== filters.city) {
            setFilters(prev => ({ ...prev, city: cityParam }));
        }
    }, [searchParams]);

    useEffect(() => {
        fetchPackages();
    }, [filters]);

    const fetchPackages = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.city) params.append('destination', filters.city);
            if (filters.minPrice) params.append('minPrice', filters.minPrice);
            if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
            if (filters.rating) params.append('rating', filters.rating); // Note: Backend needs to support this

            const response = await api.get(`/packages?${params.toString()}`);
            setPackages(response.data.data);
        } catch (error) {
            console.error('Error fetching packages:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pt-32 pb-24 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                    <div className="text-left">
                        <span className="text-primary-600 font-bold uppercase tracking-widest text-xs mb-2 block">Explorer Packages</span>
                        <h1 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">
                            Adventure <span className="text-primary-500">Awaits</span>
                        </h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="relative group">
                            <button className="flex items-center space-x-2 bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100 hover:border-primary-500 transition-colors font-medium text-sm">
                                <SlidersHorizontal size={18} className="text-primary-600" />
                                <span>All Filters</span>
                            </button>
                        </div>
                        <div className="flex items-center bg-white p-1 rounded-2xl shadow-sm border border-gray-100">
                            <button 
                                onClick={() => setViewMode('grid')}
                                className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${viewMode === 'grid' ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-900'}`}>
                                Grid
                            </button>
                            <button 
                                onClick={() => setViewMode('list')}
                                className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${viewMode === 'list' ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-900'}`}>
                                List
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-10">
                    {/* Sidebar Filters */}
                    <aside className="lg:w-1/4 space-y-8">
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50">
                            <h3 className="text-xl font-extrabold mb-8 flex items-center space-x-2">
                                <Filter size={20} className="text-primary-600" />
                                <span>Filters</span>
                            </h3>

                            <div className="space-y-8">
                                {/* Search */}
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Search</label>
                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            value={filters.city}
                                            onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
                                            placeholder="Destination name..."
                                            className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary-500 transition-all font-medium"
                                        />
                                    </div>
                                </div>

                                {/* Price Range */}
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Price Range</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="number"
                                            placeholder="Min"
                                            className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                            onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                                        />
                                        <input
                                            type="number"
                                            placeholder="Max"
                                            className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                            onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                {/* Star Rating */}
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Star Rating</label>
                                    <div className="space-y-2">
                                        {[5, 4, 3, 2].map((rating) => (
                                            <label key={rating} className="flex items-center space-x-3 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name="rating"
                                                    className="w-5 h-5 border-gray-200 text-primary-600 focus:ring-primary-500 rounded-lg cursor-pointer transition-all"
                                                    onChange={() => setFilters(prev => ({ ...prev, rating }))}
                                                />
                                                <span className="text-sm font-medium text-gray-600 group-hover:text-primary-600 transition-colors flex items-center">
                                                    {rating}+ Stars
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={() => setFilters({ city: '', category: '', minPrice: '', maxPrice: '', rating: '' })}
                                    className="w-full py-4 text-sm font-black text-gray-400 hover:text-primary-600 transition-colors uppercase tracking-widest"
                                >
                                    Clear All
                                </button>
                            </div>
                        </div>

                        {/* Support Promo */}
                        <div className="bg-primary-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-primary-200">
                            <div className="relative z-10">
                                <h4 className="text-2xl font-black mb-4 leading-tight">Need expert travel advice?</h4>
                                <p className="text-primary-100 font-light text-sm mb-6">Our concierge team is available 24/7 to help you plan the perfect trip.</p>
                                <button className="bg-white text-primary-600 px-6 py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-primary-50 transition-colors">
                                    Chat Now
                                </button>
                            </div>
                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                        </div>
                    </aside>

                    {/* Package Grid */}
                    <main className="flex-1">
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {[1, 2, 4, 5, 6].map(i => (
                                    <div key={i} className="h-[450px] bg-gray-200 animate-pulse rounded-[2rem]"></div>
                                ))}
                            </div>
                        ) : packages.length > 0 ? (
                            <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 gap-8" : "flex flex-col gap-6"}>
                                {packages.map((pkg) => (
                                    <PackageCard key={pkg._id} pkg={pkg} listView={viewMode === 'list'} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-[3rem] p-20 text-center border border-gray-100">
                                <h3 className="text-2xl font-bold text-gray-900 mb-4">No packages found</h3>
                                <p className="text-gray-500 font-light mb-8">Try adjusting your filters to find your next adventure.</p>
                                <button
                                    onClick={() => setFilters({ city: '', category: '', minPrice: '', maxPrice: '', rating: '' })}
                                    className="luxury-button"
                                >
                                    Reset Filters
                                </button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default PackageListing;
