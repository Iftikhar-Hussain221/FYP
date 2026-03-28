import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import CarCard from '../../components/cars/CarCard';
import { Car, Search, SlidersHorizontal, Info, ChevronRight, Zap, X, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebounce } from 'use-debounce';

const CarListing = () => {
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('All');
    const [viewMode, setViewMode] = useState('grid');
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState('');
    const [debouncedSearch] = useDebounce(search, 400);

    const [filters, setFilters] = useState({
        minPrice: '',
        maxPrice: '',
        transmission: '',
        fuelType: ''
    });
    const [showFilters, setShowFilters] = useState(false);

    const categories = ['All', 'Jeep', 'Sedan', 'SUV', 'Minibus', 'Coaster', 'Luxury'];

    useEffect(() => {
        setCurrentPage(1);
    }, [activeCategory, debouncedSearch, filters]);

    useEffect(() => {
        fetchCars();
    }, [activeCategory, debouncedSearch, filters, currentPage]);

    const fetchCars = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (activeCategory !== 'All') params.append('category', activeCategory.toLowerCase());
            if (debouncedSearch) params.append('search', debouncedSearch);
            if (filters.minPrice) params.append('minPrice', filters.minPrice);
            if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
            if (filters.transmission) params.append('transmission', filters.transmission);
            if (filters.fuelType) params.append('fuelType', filters.fuelType);
            
            params.append('page', currentPage);
            params.append('limit', viewMode === 'grid' ? 9 : 10);

            const response = await api.get(`/public/cars?${params.toString()}`);
            setCars(response.data.data || []);
            setTotalPages(response.data.totalPages || 1);
            setTotalCount(response.data.total || 0);
        } catch (error) {
            console.error('Error fetching cars:', error);
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = () => {
        setSearch('');
        setFilters({ minPrice: '', maxPrice: '', transmission: '', fuelType: '' });
        setActiveCategory('All');
    };

    const hasActiveFilters = search || filters.minPrice || filters.maxPrice || filters.transmission || filters.fuelType || activeCategory !== 'All';

    return (
        <div className="pt-32 pb-24 bg-white min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Fleet Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
                    <div className="text-left">
                        <motion.span
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-primary-600 font-black uppercase tracking-[0.3em] text-[10px] mb-4 block"
                        >
                            The K2Zen Fleet
                        </motion.span>
                        <motion.h1
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-4xl md:text-7xl font-black text-gray-900 leading-none"
                        >
                            Ultimate <span className="text-primary-500">Mobility.</span>
                        </motion.h1>
                        {!loading && (
                            <p className="text-gray-400 font-medium mt-3">
                                {totalCount} {totalCount === 1 ? 'vehicle' : 'vehicles'} available
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <button
                            onClick={() => setShowFilters(v => !v)}
                            className={`flex items-center space-x-2 px-5 py-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${showFilters || hasActiveFilters ? 'bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-100' : 'bg-gray-50 border-gray-100 text-gray-400 hover:text-gray-900'}`}
                        >
                            <SlidersHorizontal size={14} />
                            <span>Filters</span>
                            {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-white/70"></span>}
                        </button>

                        <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`px-4 py-2 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest ${viewMode === 'grid' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-400 hover:text-gray-900'}`}
                            >
                                Grid
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`px-4 py-2 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest ${viewMode === 'list' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-400 hover:text-gray-900'}`}
                            >
                                List
                            </button>
                        </div>
                    </div>
                </div>

                {/* Category Selection */}
                <div className="flex bg-gray-50 p-1.5 rounded-[1.5rem] border border-gray-100 overflow-x-auto no-scrollbar max-w-full mb-8">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-8 py-3 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${activeCategory === cat ? 'bg-white text-primary-600 shadow-md ring-1 ring-gray-100' : 'text-gray-400 hover:text-gray-900'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Search Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-50 p-5 rounded-[2.5rem] border border-gray-100 mb-8 flex items-center gap-4 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all"
                >
                    <Search className="text-gray-400 shrink-0" size={20} />
                    <input
                        type="text"
                        placeholder="Search by model or brand..."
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
                            className="overflow-hidden mb-12"
                        >
                            <div className="bg-gray-50 p-10 rounded-[3.5rem] border border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-12">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-5">Price Range / Day (PKR)</p>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="number"
                                            placeholder="Min"
                                            value={filters.minPrice}
                                            onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                                            className="w-full bg-white border border-gray-100 rounded-[1.5rem] px-6 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500 transition-all shadow-sm"
                                        />
                                        <input
                                            type="number"
                                            placeholder="Max"
                                            value={filters.maxPrice}
                                            onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                                            className="w-full bg-white border border-gray-100 rounded-[1.5rem] px-6 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500 transition-all shadow-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-5">Transmission System</p>
                                    <div className="flex gap-3">
                                        {['automatic', 'manual'].map(t => (
                                            <button
                                                key={t}
                                                onClick={() => setFilters(prev => ({ ...prev, transmission: prev.transmission === t ? '' : t }))}
                                                className={`flex-1 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest border transition-all ${filters.transmission === t ? 'bg-primary-600 border-primary-600 text-white shadow-xl shadow-primary-100' : 'bg-white border-gray-100 text-gray-400 hover:border-primary-200 shadow-sm'}`}
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-5">Power Source</p>
                                    <div className="flex flex-wrap gap-3">
                                        {['petrol', 'diesel', 'electric', 'hybrid'].map(f => (
                                            <button
                                                key={f}
                                                onClick={() => setFilters(prev => ({ ...prev, fuelType: prev.fuelType === f ? '' : f }))}
                                                className={`px-5 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest border transition-all ${filters.fuelType === f ? 'bg-primary-600 border-primary-600 text-white shadow-xl shadow-primary-100' : 'bg-white border-gray-100 text-gray-400 hover:border-primary-200 shadow-sm'}`}
                                            >
                                                {f}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {hasActiveFilters && (
                                    <div className="md:col-span-3 pt-8 border-t border-gray-200/60 flex justify-between items-center">
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Active filters applied</p>
                                        <button onClick={clearFilters} className="text-red-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:text-red-600 transition-colors bg-red-50 px-6 py-3 rounded-xl">
                                            <X size={14} />
                                            Reset All Filters
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Dynamic Warning/Offer (Only on first page without search) */}
                {!hasActiveFilters && currentPage === 1 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-primary-900 text-white p-10 rounded-[4rem] shadow-2xl mb-16 relative overflow-hidden"
                    >
                        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
                            <div className="flex flex-col md:flex-row items-center space-x-0 md:space-x-8">
                                <div className="w-20 h-20 bg-primary-500 rounded-3xl flex items-center justify-center shrink-0 mb-6 md:mb-0">
                                    <Zap className="text-white" size={32} />
                                </div>
                                <div className="max-w-xl">
                                    <h3 className="text-3xl font-black mb-2">Sustainable Elite Drive</h3>
                                    <p className="text-primary-100 font-light text-lg">Our EV collection grows every month. Experience zero-emission high-performance luxury with K2Zen.</p>
                                </div>
                            </div>
                            <button className="bg-white text-primary-900 px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-100 transition-all shrink-0 shadow-xl active:scale-95">
                                Explore EV Collection
                            </button>
                        </div>
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-800/40 rounded-full blur-[120px] -mr-60 -mt-60"></div>
                    </motion.div>
                )}

                {/* Content Grid */}
                {loading ? (
                    <div className={`grid gap-10 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className={`${viewMode === 'grid' ? 'h-[500px]' : 'h-[280px]'} bg-gray-50 animate-pulse rounded-[2.5rem]`}></div>
                        ))}
                    </div>
                ) : cars.length > 0 ? (
                    <>
                        <div className={`grid gap-10 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                            {cars.map((car, i) => (
                                <motion.div
                                    key={car._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <CarCard car={car} listView={viewMode === 'list'} />
                                </motion.div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-4 mt-24">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="p-5 rounded-3xl border border-gray-100 bg-white shadow-sm hover:border-primary-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`w-16 h-16 rounded-3xl text-sm font-black transition-all ${currentPage === page ? 'bg-primary-600 text-white shadow-2xl shadow-primary-100 scale-110' : 'bg-white border border-gray-100 text-gray-500 hover:border-primary-300'}`}
                                    >
                                        {page}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="p-5 rounded-3xl border border-gray-100 bg-white shadow-sm hover:border-primary-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronRight size={24} />
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="py-40 text-center bg-gray-50 rounded-[4rem] border border-gray-100">
                        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                            <Car className="text-gray-200" size={40} />
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 mb-4">Fleet currently docked</h3>
                        <p className="text-gray-500 mt-4 font-light max-w-sm mx-auto text-lg leading-relaxed">We don't have any vehicles matching your current selection. Try broadening your criteria or exploring other elite categories.</p>
                        <button 
                            onClick={clearFilters}
                            className="mt-12 px-10 py-5 bg-primary-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95"
                        >
                            Reset Exploration
                        </button>
                    </div>
                )}

                {/* Fleet Service Teaser */}
                {!hasActiveFilters && (
                    <section className="mt-40 pt-40 border-t border-gray-100">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
                            <div className="text-left">
                                <span className="text-primary-600 font-black uppercase tracking-[0.3em] text-[10px] mb-8 block">K2Zen Elite Drive</span>
                                <h2 className="text-5xl md:text-7xl font-black text-gray-900 leading-[0.9] mb-12">
                                    Chauffeur <br /> <span className="text-primary-500 italic font-serif font-light">Excellence</span>
                                </h2>
                                <p className="text-gray-500 text-xl font-light leading-relaxed mb-12 max-w-xl">
                                    For those who prefer to be driven, our professional chauffeurs provide a seamless, secure, and discreet transportation experience worldwide.
                                </p>
                                <div className="grid grid-cols-2 gap-6">
                                    {['24/7 Availability', 'Airport Meet & Greet', 'Multi-City Travel', 'Corporate Fleet'].map(t => (
                                        <div key={t} className="flex items-center space-x-4 bg-gray-50 p-6 rounded-[2rem] border border-gray-100">
                                            <div className="w-2.5 h-2.5 bg-primary-500 rounded-full"></div>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-700">{t}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="relative">
                                <img src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1000" className="rounded-[4rem] shadow-2xl" alt="Chauffeur service" />
                                <div className="absolute -bottom-10 -left-10 bg-white/80 backdrop-blur-2xl p-10 rounded-[3rem] border border-white shadow-2xl max-w-[320px]">
                                    <div className="flex items-center space-x-6">
                                        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg">
                                            <Info size={30} />
                                        </div>
                                        <p className="text-gray-900 text-sm font-black leading-snug">Available in 45+ luxury destinations worldwide with 24/7 concierge support.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
};

export default CarListing;
