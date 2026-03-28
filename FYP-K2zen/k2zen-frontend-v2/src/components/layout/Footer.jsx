import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-gray-950 text-white pt-20 pb-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand */}
                    <div className="space-y-6">
                        <Link to="/" className="flex items-center space-x-2">
                            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                                <span className="text-white font-bold text-xl">K2</span>
                            </div>
                            <span className="text-2xl font-bold font-heading">Zen Adventure</span>
                        </Link>
                        <p className="text-gray-400 leading-relaxed font-light">
                            Crafting unique and high-end travel experiences across the globe. From serene landscapes to bustling cities, we redefine luxury exploration.
                        </p>
                        <div className="flex items-center space-x-4">
                            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                                <a key={i} href="#" className="w-10 h-10 rounded-full border border-gray-800 flex items-center justify-center hover:bg-primary-600 hover:border-primary-600 transition-all duration-300 group">
                                    <Icon size={18} className="text-gray-400 group-hover:text-white" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-lg font-bold mb-8 font-heading uppercase tracking-widest text-primary-500">Quick Links</h4>
                        <ul className="space-y-4">
                            {['Home', 'Destinations', 'Hotels', 'Cars', 'Gallery', 'About', 'Contact'].map((item) => (
                                <li key={item}>
                                    <Link to={`/${item.toLowerCase() === 'home' ? '' : (item.toLowerCase() === 'destinations' ? 'packages' : item.toLowerCase())}`} className="text-gray-400 hover:text-white transition-colors flex items-center group">
                                        <span className="w-0 group-hover:w-4 h-[1px] bg-primary-500 transition-all duration-300 mr-0 group-hover:mr-2"></span>
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-lg font-bold mb-8 font-heading uppercase tracking-widest text-primary-500">Get in Touch</h4>
                        <ul className="space-y-5">
                            <li className="flex items-start space-x-4 group">
                                <div className="mt-1 p-2 rounded-lg bg-gray-900 border border-gray-800 group-hover:border-primary-500 transition-colors">
                                    <MapPin size={18} className="text-primary-500" />
                                </div>
                                <span className="text-gray-400 leading-relaxed">123 Luxury Avenue, Paradise Valley, CA 90210, USA</span>
                            </li>
                            <li className="flex items-center space-x-4 group">
                                <div className="p-2 rounded-lg bg-gray-900 border border-gray-800 group-hover:border-primary-500 transition-colors">
                                    <Phone size={18} className="text-primary-500" />
                                </div>
                                <span className="text-gray-400">+1 (555) 123-4567</span>
                            </li>
                            <li className="flex items-center space-x-4 group">
                                <div className="p-2 rounded-lg bg-gray-900 border border-gray-800 group-hover:border-primary-500 transition-colors">
                                    <Mail size={18} className="text-primary-500" />
                                </div>
                                <span className="text-gray-400">concierge@k2zen.com</span>
                            </li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="text-lg font-bold mb-8 font-heading uppercase tracking-widest text-primary-500">Newsletter</h4>
                        <p className="text-gray-400 mb-6 font-light">Subscribe to get travel tips and exclusive luxury offers.</p>
                        <form className="relative">
                            <input
                                type="email"
                                placeholder="Your email"
                                className="w-full bg-gray-900 border border-gray-800 rounded-xl py-4 px-5 text-gray-100 placeholder:text-gray-600 focus:outline-none focus:border-primary-500 transition-colors"
                            />
                            <button className="absolute right-2 top-2 bottom-2 bg-primary-600 hover:bg-primary-700 text-white px-4 rounded-lg transition-colors">
                                Join
                            </button>
                        </form>
                    </div>
                </div>

                <div className="pt-10 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm">
                    <p>© {new Date().getFullYear()} K2Zen Adventure. All rights reserved.</p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-white transition-colors">Cookies Settings</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
