import React, { useState, useEffect } from 'react';
import Hero from '../components/home/Hero';
import PackageCard from '../components/packages/PackageCard';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { motion } from 'framer-motion';
import { Compass, ShieldCheck, CreditCard, Sparkles, ArrowUpRight, Hotel, Car, Camera, ArrowRight } from 'lucide-react';
import HotelCard from '../components/hotels/HotelCard';
import CarCard from '../components/cars/CarCard';
import { getImageUrl } from '../utils/imageUtils';
import TestimonialsCarousel from '../components/home/TestimonialsCarousel';

const DestinationCard = ({ name, image, count, className, onClick }) => (
    <motion.div
        onClick={onClick}
        whileHover={{ scale: 0.98 }}
        className={`relative rounded-3xl overflow-hidden group cursor-pointer ${className}`}
    >
        <img src={image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={name} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        <div className="absolute bottom-6 left-6 text-left">
            <p className="text-xs font-black uppercase tracking-widest text-primary-400 mb-1">{count}</p>
            <h3 className="text-2xl font-black text-white">{name}</h3>
        </div>
        <div className="absolute top-6 right-6 w-10 h-10 rounded-full glass flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
            <ArrowUpRight size={20} className="text-white" />
        </div>
    </motion.div>
);

const Home = () => {
    const navigate = useNavigate();
    const [featuredPackages, setFeaturedPackages] = useState([]);
    const [featuredHotels, setFeaturedHotels] = useState([]);
    const [featuredCars, setFeaturedCars] = useState([]);
    const [destinations, setDestinations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [packagesRes, hotelsRes, carsRes, destinationsRes] = await Promise.all([
                    api.get('/packages/featured?limit=3'),
                    api.get('/public/hotels/featured?limit=3'),
                    api.get('/public/cars/featured?limit=3'),
                    api.get('/packages/all-destinations')
                ]);
                
                setFeaturedPackages(packagesRes.data.data || []);
                setFeaturedHotels(hotelsRes.data.data || []);
                setFeaturedCars(carsRes.data.data || []);
                setDestinations(destinationsRes.data.data?.slice(0, 4) || []);
            } catch (error) {
                console.error('Error fetching homepage data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const features = [
        { icon: Compass, title: 'Expert Guidance', desc: 'Our travel experts plan every detail for a seamless experience.' },
        { icon: ShieldCheck, title: 'Safe & Secure', desc: 'Your safety is our priority with vetted partners and 24/7 support.' },
        { icon: CreditCard, title: 'Best Value', desc: 'Premium luxury experiences at the most competitive market prices.' },
        { icon: Sparkles, title: 'Bespoke Customization', desc: 'Tailor every journey to your specific desires and preferences.' },
    ];

    return (
        <div className="overflow-hidden">
            <Hero />

            {/* Features Section */}
            <section className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -10 }}
                                className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col items-center text-center group"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mb-6 group-hover:bg-primary-600 transition-colors duration-300">
                                    <f.icon className="text-primary-600 group-hover:text-white transition-colors" size={32} />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                                <p className="text-gray-500 font-light text-sm">{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Packages Section */}
            <section className="py-32 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-end mb-16">
                        <div className="text-left">
                            <span className="text-primary-600 font-bold uppercase tracking-widest text-sm mb-4 block">Recommended for you</span>
                            <h2 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">
                                Featured <span className="text-primary-500">Adventures</span>
                            </h2>
                        </div>
                        <Link to="/packages" className="hidden md:flex items-center space-x-2 text-primary-600 font-bold hover:underline underline-offset-8">
                            <span>Explore All Packages</span>
                            <ArrowUpRight size={20} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[1, 2, 3].map(i => <div key={i} className="h-96 bg-gray-100 animate-pulse rounded-[2.5rem]"></div>)}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {featuredPackages.map((pkg) => (
                                <PackageCard key={pkg._id} pkg={pkg} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Premium Hotels Section */}
            <section className="py-32 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
                        <div className="text-center md:text-left">
                            <div className="flex items-center justify-center md:justify-start space-x-3 text-primary-600 mb-4">
                                <Hotel size={24} />
                                <span className="font-bold uppercase tracking-widest text-sm">Resorts & Spas</span>
                            </div>
                            <h2 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">
                                World-Class <span className="text-primary-500 italic font-serif font-light">Stays</span>
                            </h2>
                        </div>
                        <Link to="/hotels" className="luxury-button flex items-center space-x-2">
                            <span>View All Hotels</span>
                            <ArrowRight size={18} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[1, 2, 3].map(i => <div key={i} className="h-96 bg-gray-100 animate-pulse rounded-[2.5rem]"></div>)}
                        </div>
                    ) : featuredHotels.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {featuredHotels.map(h => (
                                <HotelCard key={h._id} hotel={h} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 py-12">No premium hotels available at the moment.</div>
                    )}
                </div>
            </section>

            {/* Elite Fleet Section */}
            <section className="py-32 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-primary-950 rounded-[4rem] p-12 md:p-24 relative overflow-hidden text-center md:text-left">
                        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                            <div>
                                <div className="flex items-center space-x-3 text-primary-400 mb-6">
                                    <Car size={32} />
                                    <span className="font-black uppercase tracking-[0.3em] text-xs">The K2Zen Fleet</span>
                                </div>
                                <h2 className="text-4xl md:text-6xl font-black text-white leading-tight mb-8">
                                    Ultimate <br /> <span className="text-primary-500 italic font-serif font-light">Mobility</span>
                                </h2>
                                <p className="text-primary-100/70 text-lg font-light leading-relaxed mb-10 max-w-lg">
                                    Experience the freedom of high-performance engineering. Our fleet of electric and luxury vehicles is at your command.
                                </p>
                                <Link to="/cars" className="inline-flex items-center space-x-4 bg-white text-primary-900 px-10 py-5 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-primary-50 transition-all shadow-2xl active:scale-95 group">
                                    <span>Discover Fleet</span>
                                    <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                                </Link>
                            </div>
                            <div className="relative">
                                <motion.img
                                    whileHover={{ scale: 1.05, rotate: -2 }}
                                    src={getImageUrl(featuredCars[0]?.images?.[0]?.url || featuredCars[0]?.images?.[0], "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800")}
                                    className="w-full rounded-[3rem] shadow-2xl"
                                    alt={featuredCars[0]?.model || "Luxury Car"}
                                />
                                <div className="absolute -bottom-10 -right-10 bg-primary-500 p-8 rounded-[2.5rem] shadow-2xl hidden md:block">
                                    <p className="text-4xl font-black text-white mb-1">Top</p>
                                    <p className="text-primary-100 text-[10px] font-bold uppercase tracking-widest">{featuredCars[0]?.category || 'Electric Luxury'}</p>
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-900/40 rounded-full blur-[120px] -mr-64 -mt-64"></div>
                    </div>
                </div>
            </section>

            {/* Destination Grid Section */}
            <section className="py-32 bg-gray-950 text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-900/20 rounded-full blur-[120px] -mr-48 -mt-48"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-900/20 rounded-full blur-[120px] -ml-48 -mb-48"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center mb-20">
                        <span className="text-primary-400 font-bold uppercase tracking-widest text-sm mb-4 block">Top Destinations</span>
                        <h2 className="text-4xl md:text-6xl font-black text-white leading-tight">
                            Escape The <span className="italic font-serif font-light text-primary-300">Ordinary</span>
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-[600px]">
                        {destinations.map((dest, index) => {
                            const classes = [
                                "md:col-span-2 md:row-span-2",
                                "md:col-span-1 md:row-span-1",
                                "md:col-span-1 md:row-span-1",
                                "md:col-span-2 md:row-span-1"
                            ];
                            const defaultImages = [
                                'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=800',
                                'https://images.unsplash.com/photo-1531210483974-4f8c1f33fd35?q=80&w=800',
                                'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800',
                                'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=800'
                            ];
                            return (
                                <DestinationCard
                                    key={dest._id}
                                    name={dest.name}
                                    image={getImageUrl(dest.image, defaultImages[index % 4])}
                                    className={classes[index % 4]}
                                    count={dest.isPopular ? 'Popular' : 'Explore'}
                                    onClick={() => navigate(`/packages?city=${dest.name}`)}
                                />
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Visual Journey Section */}
            <section className="py-32 bg-gray-50 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="flex items-center justify-center space-x-3 text-primary-600 mb-4">
                            <Camera size={24} />
                            <span className="font-bold uppercase tracking-widest text-sm">Visual Discovery</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight mb-8">
                            Capture The <span className="text-primary-500 italic font-serif font-light">Moment</span>
                        </h2>
                        <Link to="/gallery" className="luxury-button inline-flex items-center space-x-2">
                            <span>Enter Gallery</span>
                            <ArrowUpRight size={18} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-[400px]">
                        {[
                            ...featuredPackages.slice(0, 2).map(p => p.featuredImage?.url || p.images?.[0]?.url || p.images?.[0]),
                            ...featuredHotels.slice(0, 1).map(h => h.images?.[0]),
                            ...featuredCars.slice(0, 1).map(c => c.images?.[0]),
                            'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=400',
                            'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=400'
                        ].filter(Boolean).slice(0, 4).map((img, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ scale: 0.95 }}
                                className={`rounded-2xl overflow-hidden shadow-lg ${i % 2 === 0 ? 'mt-8' : ''}`}
                            >
                                <img src={getImageUrl(img)} className="w-full h-full object-cover" alt="Travel" />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About Section Teaser */}
            <section className="py-32 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        <div className="lg:w-1/2 relative">
                            <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary-100 rounded-full blur-2xl z-0"></div>
                            <img
                                src="https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=1000&auto=format&fit=crop"
                                className="rounded-3xl shadow-2xl relative z-10 w-full object-cover aspect-[4/5]"
                                alt="Luxury Villa"
                            />
                            <div className="absolute -bottom-8 -right-8 glass p-6 rounded-2xl z-20 hidden md:block border border-gray-100 shadow-xl">
                                <div className="flex items-center space-x-4">
                                    <div className="bg-primary-500 w-12 h-12 rounded-full flex items-center justify-center">
                                        <Sparkles className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black text-gray-900">15k+</p>
                                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Happy Travelers</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:w-1/2 text-left">
                            <span className="text-primary-600 font-bold uppercase tracking-widest text-sm mb-4 block">Our Story</span>
                            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">
                                Redefining the Art of <span className="text-primary-500">Luxury Exploration</span>
                            </h2>
                            <p className="text-gray-600 text-lg mb-8 leading-relaxed font-light italic">
                                "We believe that travel is not just about visiting new places, but about transforming the way you see the world."
                            </p>
                            <div className="space-y-6 mb-10 text-gray-500">
                                <p>K2Zen Adventure was founded on the principle of providing unparalleled access to the world's most exclusive destinations. Every itinerary we design is a masterpiece of precision and luxury.</p>
                                <div className="flex items-center space-x-3">
                                    <div className="w-5 h-5 bg-primary-100 rounded-full flex items-center justify-center">
                                        <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                                    </div>
                                    <span className="font-medium text-gray-800">Curated private villa collections</span>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className="w-5 h-5 bg-primary-100 rounded-full flex items-center justify-center">
                                        <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                                    </div>
                                    <span className="font-medium text-gray-800">Bespoke 24/7 concierge services</span>
                                </div>
                            </div>
                            <button className="luxury-button pr-8 flex items-center space-x-3 group">
                                <span>Learn More About Us</span>
                                <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform duration-300" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <TestimonialsCarousel />
        </div>
    );
};



export default Home;
