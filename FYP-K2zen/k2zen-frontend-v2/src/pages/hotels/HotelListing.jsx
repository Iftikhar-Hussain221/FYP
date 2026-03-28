import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/api';
import HotelCard from '../../components/hotels/HotelCard';
import { Building2, Search, SlidersHorizontal, Star, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebounce } from 'use-debounce';



const HotelListing = () => {
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('grid');
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState('');
    const [debouncedSearch] = useDebounce(search, 400);

    const [filters, setFilters] = useState({
        minPrice: '',
        maxPrice: '',
        rating: '',
    });
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch, filters]);

    useEffect(() => {
        fetchHotels();
    }, [debouncedSearch, filters, currentPage]);

    const fetchHotels = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (debouncedSearch) params.append('city', debouncedSearch);
            if (filters.minPrice) params.append('minPrice', filters.minPrice);
            if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
            if (filters.rating) params.append('rating', filters.rating);
            params.append('page', currentPage);
            params.append('limit', 9);

            const response = await api.get(`/public/hotels?${params.toString()}`);
            setHotels(response.data.data || []);
            setTotalPages(response.data.totalPages || 1);
            setTotalCount(response.data.total || 0);
        } catch (error) {
            console.error('Error fetching hotels:', error);
        } finally {
            setLoading(false);
        }
    };



    const clearFilters = () => {
        setSearch('');
        setFilters({ minPrice: '', maxPrice: '', rating: '' });
    };

    const hasActiveFilters = search || filters.minPrice || filters.maxPrice || filters.rating;

    return (
        <div className="pt-32 pb-24 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
                    <div className="text-left">
                        <motion.span
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-primary-600 font-black uppercase tracking-[0.3em] text-[10px] mb-4 block"
                        >
                            Luxury Accommodations
                        </motion.span>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-4xl md:text-6xl font-black text-gray-900 leading-none"
                        >
                            Exquisite <span className="text-primary-500 italic font-serif font-light">Escapes</span>
                        </motion.h1>
                        {!loading && (
                            <p className="text-gray-400 font-medium mt-3">
                                {totalCount} {totalCount === 1 ? 'hotel' : 'hotels'} available
                            </p>
                        )}
                    </div>

                    <div className="flex items-center space-x-3">
                        <button
                            onClick={() => setShowFilters(v => !v)}
                            className={`flex items-center space-x-2 px-5 py-3.5 rounded-2xl border text-sm font-bold transition-all ${showFilters || hasActiveFilters ? 'bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-100' : 'bg-white border-gray-100 hover:border-primary-300'}`}
                        >
                            <SlidersHorizontal size={16} />
                            <span>Filters</span>
                            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-white/70"></span>}
                        </button>
                        <div className="flex items-center bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`px-5 py-2.5 rounded-xl transition-all text-sm font-black ${viewMode === 'grid' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'text-gray-400 hover:text-gray-900'}`}
                            >
                                Grid
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`px-5 py-2.5 rounded-xl transition-all text-sm font-black ${viewMode === 'list' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'text-gray-400 hover:text-gray-900'}`}
                            >
                                List
                            </button>
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 mb-5 flex items-center gap-4"
                >
                    <Search className="text-gray-400 shrink-0" size={20} />
                    <input
                        type="text"
                        placeholder="Search by city or hotel name..."
                        className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-gray-900 placeholder:text-gray-300"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button onClick={() => setSearch('')} className="text-gray-300 hover:text-gray-600 transition-colors">
                            <X size={18} />
                        </button>
                    )}
                </motion.div>

                {/* Collapsible Filters */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden mb-6"
                        >
                            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 space-y-6">
                                {/* Price Range */}
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Price per Night (PKR)</p>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="number"
                                            placeholder="Min"
                                            value={filters.minPrice}
                                            onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                                            className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary-500 outline-none"
                                        />
                                        <span className="text-gray-300">—</span>
                                        <input
                                            type="number"
                                            placeholder="Max"
                                            value={filters.maxPrice}
                                            onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                                            className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary-500 outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Star Rating */}
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Minimum Star Rating</p>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <button
                                                key={star}
                                                onClick={() => setFilters(prev => ({ ...prev, rating: prev.rating === String(star) ? '' : String(star) }))}
                                                className={`flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-bold border transition-all ${filters.rating === String(star) ? 'bg-yellow-400 border-yellow-400 text-white' : 'bg-gray-50 border-gray-100 text-gray-600 hover:border-yellow-300'}`}
                                            >
                                                <Star size={14} className={filters.rating === String(star) ? 'fill-white text-white' : 'text-yellow-400 fill-yellow-400'} />
                                                {star}+
                                            </button>
                                        ))}
                                    </div>
                                </div>



                                {hasActiveFilters && (
                                    <button onClick={clearFilters} className="flex items-center gap-2 text-sm font-bold text-red-400 hover:text-red-600 transition-colors">
                                        <X size={16} />
                                        Clear all filters
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Content Area */}
                {loading ? (
                    <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="h-[420px] bg-gray-200 animate-pulse rounded-[2.5rem]"></div>
                        ))}
                    </div>
                ) : hotels.length > 0 ? (
                    <>
                        <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                            {hotels.map((hotel, i) => (
                                <motion.div
                                    key={hotel._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <HotelCard hotel={hotel} listView={viewMode === 'list'} />
                                </motion.div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-4 mt-16">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="p-3 rounded-xl border border-gray-100 bg-white shadow-sm hover:border-primary-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`w-11 h-11 rounded-xl text-sm font-black transition-all ${currentPage === page ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-white border border-gray-100 text-gray-500 hover:border-primary-300'}`}
                                    >
                                        {page}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="p-3 rounded-xl border border-gray-100 bg-white shadow-sm hover:border-primary-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-[3rem] p-24 text-center border border-gray-100 shadow-sm"
                    >
                        <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-8">
                            <Building2 className="text-primary-600" size={40} />
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 mb-4">No hotels found</h3>
                        <p className="text-gray-500 font-light text-lg mb-10 max-w-md mx-auto">
                            We couldn't find any luxury stays matching your criteria. Try adjusting your search filters.
                        </p>
                        <button onClick={clearFilters} className="px-8 py-4 bg-primary-600 text-white rounded-2xl font-black text-sm hover:bg-primary-700 transition-all shadow-lg shadow-primary-100">
                            Discover All Hotels
                        </button>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default HotelListing;
