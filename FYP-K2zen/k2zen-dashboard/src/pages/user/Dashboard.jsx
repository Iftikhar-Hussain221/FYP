import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  FiCalendar,
  FiStar,
  FiHeart,
  FiUser,
  FiDollarSign,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiTrendingUp,
  FiMap,
  FiEye,
  FiPackage,
  FiHome as FiHotel,
  FiTruck,
  FiArrowRight,
} from 'react-icons/fi';
import StatsCard from '../../components/charts/StatsCard';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../utils/formatters';

const UserDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalSpent: 0,
    completedBookings: 0,
    pendingBookings: 0,
    cancelledBookings: 0,
    totalReviews: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [recommendedPackages, setRecommendedPackages] = useState([]);
  const [recommendedHotels, setRecommendedHotels] = useState([]);
  const [recommendedCars, setRecommendedCars] = useState([]);
  const [upcomingBookings, setUpcomingBookings] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch ALL user bookings (for stats computation)
      const allBookingsRes = await api.get('/user/bookings?limit=100');
      const allBookings = allBookingsRes.data.data || [];

      // Compute stats from bookings
      const totalBookings = allBookings.length;
      const totalSpent = allBookings.reduce((sum, b) => sum + (b.finalAmount || b.totalAmount || 0), 0);
      const completedBookings = allBookings.filter(b => b.bookingStatus === 'completed').length;
      const pendingBookings = allBookings.filter(b => b.bookingStatus === 'pending').length;
      const cancelledBookings = allBookings.filter(b => b.bookingStatus === 'cancelled').length;

      // Fetch reviews count
      let totalReviews = 0;
      try {
        const statsRes = await api.get('/user/profile/stats');
        totalReviews = statsRes.data.data?.reviews?.totalReviews || 0;
      } catch (statsErr) {
        console.warn('Stats API failed, using 0 for reviews:', statsErr.message);
      }

      setStats({
        totalBookings,
        totalSpent,
        completedBookings,
        pendingBookings,
        cancelledBookings,
        totalReviews,
      });

      // Use the 5 most recent for display
      const recent = allBookings.slice(0, 5);
      setRecentBookings(recent);

      // Upcoming = confirmed bookings
      const upcoming = allBookings.filter(b => b.bookingStatus === 'confirmed').slice(0, 3);
      setUpcomingBookings(upcoming);

      // Extract destination from last booking for personalized recommendations
      let preferredDestination = '';
      if (recent.length > 0) {
        const lastBooking = recent[0];
        if (lastBooking.bookingType === 'package' && lastBooking.package?.destination) {
          preferredDestination = lastBooking.package.destination;
        } else if (lastBooking.bookingType === 'hotel' && lastBooking.hotel?.location?.city) {
          preferredDestination = lastBooking.hotel.location.city;
        } else if (lastBooking.bookingType === 'car' && lastBooking.car?.location?.city) {
          preferredDestination = lastBooking.car.location.city;
        }
      }

      // Fetch recommended packages
      const packagesRes = await api.get(`/packages/featured?limit=4${preferredDestination ? `&destination=${preferredDestination}` : ''}`);
      setRecommendedPackages(packagesRes.data.data || []);

      // Fetch recommended hotels
      const hotelsRes = await api.get(`/public/hotels/featured?limit=4${preferredDestination ? `&city=${preferredDestination}` : ''}`);
      setRecommendedHotels(hotelsRes.data.data || []);

      // Fetch recommended cars
      const carsRes = await api.get(`/public/cars/featured?limit=4${preferredDestination ? `&city=${preferredDestination}` : ''}`);
      setRecommendedCars(carsRes.data.data || []);
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Bookings',
      value: stats.totalBookings || 0,
      icon: FiCalendar,
      change: `${stats.completedBookings || 0} completed`,
      trend: 'up',
      color: 'blue',
    },
    {
      title: 'Total Spent',
      value: formatCurrency(stats.totalSpent || 0),
      icon: FiDollarSign,
      change: 'Lifetime value',
      trend: 'up',
      color: 'green',
    },
    {
      title: 'Pending Bookings',
      value: stats.pendingBookings || 0,
      icon: FiClock,
      change: 'Awaiting confirmation',
      trend: 'up',
      color: 'yellow',
    },
    {
      title: 'Reviews',
      value: stats.totalReviews || 0,
      icon: FiStar,
      change: 'Your feedback',
      trend: 'up',
      color: 'purple',
    },
  ];

  const getBookingIcon = (type) => {
    switch (type) {
      case 'package':
        return <FiPackage className="w-5 h-5 text-blue-600" />;
      case 'hotel':
        return <FiHotel className="w-5 h-5 text-green-600" />;
      case 'car':
        return <FiTruck className="w-5 h-5 text-purple-600" />;
      default:
        return <FiCalendar className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { className: 'badge-warning', text: 'Pending' },
      confirmed: { className: 'badge-success', text: 'Confirmed' },
      approved: { className: 'badge-success', text: 'Approved' },
      cancelled: { className: 'badge-danger', text: 'Cancelled' },
      completed: { className: 'badge-info', text: 'Completed' },
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <span className={`badge ${config.className}`}>{config.text}</span>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="spinner h-12 w-12" />
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20">
      {/* Welcome Header */}
      <div className="relative group overflow-hidden bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl border border-white/5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-500/30 transition-colors duration-700" />
        <div className="relative z-10">
          <h1 className="text-5xl font-black tracking-tighter mb-4 italic">Next Adventure Awaits, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="text-slate-400 font-medium text-lg max-w-2xl leading-relaxed">
            Ready to explore the peaks? Your personalized dashboard is updated with the latest <span className="text-emerald-400 font-bold italic tracking-wide">Expeditions</span> and your travel history.
          </p>
          <div className="flex gap-4 mt-8">
            <Link to="/packages" className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3.5 rounded-2xl font-black text-sm transition-all hover:-translate-y-1 active:scale-95 shadow-lg shadow-emerald-500/20">
              Discover Packages
            </Link>
            <Link to="/user/custom-package" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-8 py-3.5 rounded-2xl font-black text-sm transition-all active:scale-95 border border-white/10">
              Tailor Your Trip
            </Link>
            <Link to="/user/profile" className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-3.5 rounded-2xl font-black text-sm transition-all hover:-translate-y-1 active:scale-95 shadow-lg shadow-amber-500/20">
              Update Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {statCards.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { to: "/user/custom-package", icon: FiMap, label: "Personalization", sub: "Custom Package", color: "purple" },
          { to: "/user/bookings", icon: FiCalendar, label: "Archive", sub: "Booking History", color: "blue" },
          { to: "/user/wishlist", icon: FiHeart, label: "Favorites", sub: "Your Wishlist", color: "rose" }
        ].map((action, i) => (
          <Link key={i} to={action.to} className="group bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-premium hover:-translate-y-2 transition-all duration-500 flex items-center gap-6">
            <div className={`w-14 h-14 rounded-2xl bg-${action.color}-50 flex items-center justify-center text-${action.color}-600 group-hover:bg-${action.color}-600 group-hover:text-white transition-colors duration-500 shadow-sm`}>
              <action.icon size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{action.label}</p>
              <p className="text-xl font-black text-slate-900 tracking-tight">{action.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Upcoming & Recent Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Bookings */}
        <div className="lg:col-span-1 bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-premium flex flex-col">
          <h3 className="text-2xl font-black text-slate-900 tracking-tighter mb-8 italic">Upcoming</h3>
          {upcomingBookings.length > 0 ? (
            <div className="space-y-6 flex-1">
              {upcomingBookings.map((booking) => (
                <Link
                  key={booking._id}
                  to={`/user/bookings/${booking._id}`}
                  className="block p-6 bg-slate-50 rounded-3xl border border-transparent hover:border-emerald-500/20 hover:bg-emerald-50/30 transition-all group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                        {getBookingIcon(booking.bookingType)}
                      </div>
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{booking.bookingType}</span>
                    </div>
                    {getStatusBadge(booking.bookingStatus)}
                  </div>
                  <p className="font-black text-slate-800 tracking-tight mb-4 group-hover:text-emerald-700 transition-colors">
                    {booking.bookingType === 'package' && booking.package?.title}
                    {booking.bookingType === 'hotel' && booking.hotel?.name}
                    {booking.bookingType === 'car' && `${booking.car?.make} ${booking.car?.model}`}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100/50">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 italic">
                      <FiCalendar size={12} />
                      <span>{formatDate(booking.bookingDetails?.startDate)}</span>
                    </div>
                    <span className="text-sm font-black text-emerald-600">{formatCurrency(booking.finalAmount)}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                <FiCalendar size={24} className="text-slate-300" />
              </div>
              <p className="text-sm font-bold text-slate-500 leading-relaxed">No upcoming adventures found.<br />Time to plan one!</p>
            </div>
          )}
        </div>

        {/* Recent Bookings Table-ish */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-premium overflow-hidden flex flex-col">
          <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter italic">Recent Travels</h3>
            <Link to="/user/bookings" className="text-xs font-black text-emerald-600 uppercase tracking-widest hover:translate-x-1 transition-transform">Complete History →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/50">
                  {['Identity', 'Explorer Item', 'Timeline', 'Investment', 'Status'].map(h => (
                    <th key={h} className="text-left py-6 px-10 text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentBookings.map((booking) => (
                  <tr key={booking._id} className="group hover:bg-emerald-50/30 transition-colors">
                    <td className="py-6 px-10">
                      <span className="text-xs font-black text-slate-900 bg-slate-100 px-3 py-1.5 rounded-lg">#{booking.bookingId}</span>
                    </td>
                    <td className="py-6 px-10">
                      <div>
                        <p className="text-sm font-black text-slate-800 italic leading-none mb-1 group-hover:text-emerald-700">{booking.bookingType === 'package' ? booking.package?.title : (booking.bookingType === 'hotel' ? booking.hotel?.name : `${booking.car?.make} ${booking.car?.model}`)}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{booking.bookingType}</p>
                      </div>
                    </td>
                    <td className="py-6 px-10 text-xs font-medium text-slate-500 whitespace-nowrap">{formatDate(booking.createdAt)}</td>
                    <td className="py-6 px-10 font-black text-emerald-600 uppercase text-sm">{formatCurrency(booking.finalAmount)}</td>
                    <td className="py-6 px-10">{getStatusBadge(booking.bookingStatus)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="space-y-12">
        {/* Recommended Packages */}
        <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-premium">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic mb-2">Curated For You</h3>
              <p className="text-slate-400 font-medium">Hand-picked expeditions based on your interests.</p>
            </div>
            <Link to="/packages" className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-slate-200">View All Adventures</Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {recommendedPackages.map((pkg) => (
              <Link
                key={pkg._id}
                to={`/packages/${pkg._id}`}
                className="group bg-slate-50 rounded-[2rem] overflow-hidden border border-transparent hover:border-emerald-500/20 hover:bg-white hover:shadow-2xl transition-all duration-500"
              >
                <div className="h-48 bg-slate-200 relative overflow-hidden">
                  {pkg.images?.[0]?.url ? (
                    <img
                      src={pkg.images[0].url}
                      alt={pkg.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-emerald-100">
                      <FiPackage className="w-12 h-12 text-emerald-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  {pkg.discountPrice && (
                    <div className="absolute top-4 left-4 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                      Special Offer
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => <FiStar key={i} size={10} className={i < Math.floor(pkg.rating || 0) ? 'fill-current' : ''} />)}
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{pkg.duration} Days</span>
                  </div>
                  <h4 className="font-black text-slate-800 tracking-tight italic line-clamp-1 mb-6 group-hover:text-emerald-700 transition-colors uppercase text-sm">{pkg.title}</h4>
                  <div className="flex items-center justify-between mt-auto">
                    <p className="text-lg font-black text-emerald-600">
                      {formatCurrency(pkg.discountPrice || pkg.price)}
                    </p>
                    <button className="w-10 h-10 bg-white shadow-sm border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-500 group-hover:text-white group-hover:border-transparent transition-all">
                      <FiArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recommended Hotels */}
        <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-premium">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic mb-2">Luxury Stays</h3>
              <p className="text-slate-400 font-medium">Top-rated hotels for your next comfortable stay.</p>
            </div>
            <Link to="/hotels" className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-slate-200">Browse All Hotels</Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {recommendedHotels.map((hotel) => (
              <Link
                key={hotel._id}
                to={`/hotels/${hotel._id}`}
                className="group bg-slate-50 rounded-[2rem] overflow-hidden border border-transparent hover:border-emerald-500/20 hover:bg-white hover:shadow-2xl transition-all duration-500"
              >
                <div className="h-48 bg-slate-200 relative overflow-hidden">
                  {hotel.images?.[0]?.url ? (
                    <img
                      src={hotel.images[0].url}
                      alt={hotel.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-blue-100">
                      <FiHotel className="w-12 h-12 text-blue-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => <FiStar key={i} size={10} className={i < Math.floor(hotel.starRating || 0) ? 'fill-current' : ''} />)}
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{hotel.location?.city || 'Elite Location'}</span>
                  </div>
                  <h4 className="font-black text-slate-800 tracking-tight italic line-clamp-1 mb-6 group-hover:text-emerald-700 transition-colors uppercase text-sm">{hotel.name}</h4>
                  <div className="flex items-center justify-between mt-auto">
                    <p className="text-lg font-black text-emerald-600">
                      From {formatCurrency(hotel.rooms?.[0]?.pricePerNight || 0)}
                    </p>
                    <button className="w-10 h-10 bg-white shadow-sm border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-500 group-hover:text-white group-hover:border-transparent transition-all">
                      <FiArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recommended Cars */}
        <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-premium">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic mb-2">Premium Fleet</h3>
              <p className="text-slate-400 font-medium">Bespoke vehicles for your ground expeditions.</p>
            </div>
            <Link to="/cars" className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-slate-200">Explore Fleet</Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {recommendedCars.map((car) => (
              <Link
                key={car._id}
                to={`/cars/${car._id}`}
                className="group bg-slate-50 rounded-[2rem] overflow-hidden border border-transparent hover:border-emerald-500/20 hover:bg-white hover:shadow-2xl transition-all duration-500"
              >
                <div className="h-48 bg-slate-200 relative overflow-hidden">
                  {car.images?.[0] ? (
                    <img
                      src={car.images[0]}
                      alt={`${car.make} ${car.model}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-purple-100">
                      <FiTruck className="w-12 h-12 text-purple-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">{car.category || 'Luxury'}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{car.transmission || 'Manual'}</span>
                  </div>
                  <h4 className="font-black text-slate-800 tracking-tight italic line-clamp-1 mb-6 group-hover:text-emerald-700 transition-colors uppercase text-sm">{car.make} {car.model}</h4>
                  <div className="flex items-center justify-between mt-auto">
                    <p className="text-lg font-black text-emerald-600">
                      {formatCurrency(car.pricePerDay || 0)} <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">/ Day</span>
                    </p>
                    <button className="w-10 h-10 bg-white shadow-sm border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-500 group-hover:text-white group-hover:border-transparent transition-all">
                      <FiArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;