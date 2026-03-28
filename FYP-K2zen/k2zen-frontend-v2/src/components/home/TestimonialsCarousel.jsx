import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import api from '../../api/api';

const StarRating = ({ rating }) => (
    <div className="flex items-center space-x-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
            <Star
                key={star}
                size={14}
                className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
            />
        ))}
    </div>
);

const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
};

const reviewTypeLabels = {
    package: 'Tour Package',
    hotel: 'Hotel',
    car: 'Car Rental',
};

const TestimonialsCarousel = () => {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [current, setCurrent] = useState(0);
    const [direction, setDirection] = useState(1);
    const visibleCount = 3; // How many cards to show at once

    useEffect(() => {
        const fetchTestimonials = async () => {
            try {
                const res = await api.get('/public/reviews/testimonials?limit=12');
                setTestimonials(res.data.data || []);
            } catch (err) {
                console.error('Failed to fetch testimonials:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchTestimonials();
    }, []);

    const total = testimonials.length;
    const maxIndex = Math.max(0, total - visibleCount);

    const prev = useCallback(() => {
        setDirection(-1);
        setCurrent((c) => Math.max(0, c - 1));
    }, []);

    const next = useCallback(() => {
        setDirection(1);
        setCurrent((c) => Math.min(maxIndex, c + 1));
    }, [maxIndex]);

    // Auto-advance
    useEffect(() => {
        if (total <= visibleCount) return;
        const interval = setInterval(() => {
            if (current >= maxIndex) {
                setDirection(-1);
                setCurrent(0);
            } else {
                setDirection(1);
                setCurrent((c) => c + 1);
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [current, total, maxIndex]);

    if (loading) {
        return (
            <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="bg-white rounded-3xl p-8 shadow-sm animate-pulse">
                                <div className="h-4 bg-gray-200 rounded mb-4 w-24" />
                                <div className="h-4 bg-gray-200 rounded mb-2 w-full" />
                                <div className="h-4 bg-gray-200 rounded mb-2 w-4/5" />
                                <div className="h-4 bg-gray-200 rounded w-3/5" />
                                <div className="flex items-center mt-8 space-x-3">
                                    <div className="w-10 h-10 bg-gray-200 rounded-full" />
                                    <div className="h-4 bg-gray-200 rounded w-24" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (!testimonials.length) return null;

    const visibleTestimonials = testimonials.slice(current, current + visibleCount);
    // If we don't have enough at the end, pad from the beginning
    if (visibleTestimonials.length < visibleCount && total >= visibleCount) {
        const needed = visibleCount - visibleTestimonials.length;
        visibleTestimonials.push(...testimonials.slice(0, needed));
    }

    return (
        <section className="py-28 bg-gradient-to-b from-gray-50 via-white to-gray-50 relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute top-0 left-0 w-72 h-72 bg-primary-50 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-60" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-50 rounded-full translate-x-1/3 translate-y-1/3 opacity-60" />

            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative">
                {/* Header */}
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="inline-block px-4 py-1.5 bg-primary-50 text-primary-600 text-xs font-black uppercase tracking-[0.25em] rounded-full mb-4">
                            Traveler Stories
                        </span>
                        <h2 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight mb-4">
                            What Our <span className="text-primary-600">Guests Say</span>
                        </h2>
                        <p className="text-gray-500 text-lg max-w-xl mx-auto font-light">
                            Real experiences from real travelers who explored K2 with us.
                        </p>
                    </motion.div>
                </div>

                {/* Carousel */}
                <div className="relative">
                    <AnimatePresence mode="wait" initial={false} custom={direction}>
                        <motion.div
                            key={current}
                            custom={direction}
                            initial={{ opacity: 0, x: direction > 0 ? 60 : -60 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: direction > 0 ? -60 : 60 }}
                            transition={{ duration: 0.4, ease: 'easeInOut' }}
                            className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
                        >
                            {visibleTestimonials.map((t, idx) => (
                                <div
                                    key={`${t._id}-${idx}`}
                                    className="relative bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 flex flex-col group hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                                >
                                    {/* Quote icon */}
                                    <div className="absolute top-6 right-7 opacity-8">
                                        <Quote size={48} className="text-primary-100 fill-primary-100" />
                                    </div>

                                    {/* Rating + type badge */}
                                    <div className="flex items-center justify-between mb-5">
                                        <StarRating rating={t.rating} />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-primary-500 bg-primary-50 px-3 py-1 rounded-full">
                                            {reviewTypeLabels[t.reviewType] || t.reviewType}
                                        </span>
                                    </div>

                                    {/* Review title */}
                                    {t.title && (
                                        <h4 className="text-base font-black text-gray-900 mb-2 leading-snug">
                                            {t.title}
                                        </h4>
                                    )}

                                    {/* Comment */}
                                    <p className="text-gray-500 text-sm leading-relaxed font-light flex-1 line-clamp-5">
                                        "{t.comment}"
                                    </p>

                                    {/* Divider */}
                                    <div className="border-t border-gray-100 my-6" />

                                    {/* Author */}
                                    <div className="flex items-center space-x-3">
                                        {t.user?.profileImage && !t.user.profileImage.includes('default') ? (
                                            <img
                                                src={t.user.profileImage}
                                                alt={t.user.name}
                                                className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-100"
                                            />
                                        ) : (
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xs font-black">
                                                {getInitials(t.user?.name)}
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-sm font-black text-gray-900">
                                                {t.user?.name || 'Anonymous Traveler'}
                                            </p>
                                            <p className="text-xs text-gray-400 font-medium">
                                                {new Date(t.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                            </p>
                                        </div>
                                        {t.verified && (
                                            <div className="ml-auto flex items-center space-x-1 text-emerald-500">
                                                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                                <span className="text-[10px] font-bold uppercase tracking-wide">Verified</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation buttons */}
                    {total > visibleCount && (
                        <div className="flex items-center justify-center mt-12 space-x-4">
                            <button
                                onClick={prev}
                                disabled={current === 0}
                                className="w-12 h-12 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-600 hover:border-primary-500 hover:text-primary-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {/* Dots */}
                            <div className="flex items-center space-x-2">
                                {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i); }}
                                        className={`rounded-full transition-all duration-300 ${
                                            i === current
                                                ? 'w-8 h-2 bg-primary-600'
                                                : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                                        }`}
                                    />
                                ))}
                            </div>

                            <button
                                onClick={next}
                                disabled={current >= maxIndex}
                                className="w-12 h-12 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-600 hover:border-primary-500 hover:text-primary-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default TestimonialsCarousel;
