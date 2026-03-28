import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiTruck,
  FiCalendar,
  FiDollarSign,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiTrendingUp,
  FiEye,
  FiStar,
  FiPlus,
} from 'react-icons/fi';
import { useAuth } from '../../../hooks/useAuth';
import StatsCard from '../../../components/charts/StatsCard';
import RevenueChart from '../../../components/charts/RevenueChart';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const CarPartnerDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCars: 0,
    activeCars: 0,
    availableCars: 0,
    verifiedCars: 0,
    totalBookings: 0,
    totalRevenue: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    completedBookings: 0,
    monthlyRevenue: 0,
    yearlyRevenue: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [popularCars, setPopularCars] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/partner/cars/dashboard/stats');
      setStats(response.data.data);

      // Fetch recent bookings
      const bookingsRes = await api.get('/partner/cars/recent-bookings');
      setRecentBookings(bookingsRes.data.data || []);

      // Fetch popular cars
      setPopularCars(response.data.data.popularCars || []);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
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
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-sm">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2 italic">Fleet Dynamics</p>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight italic">
                Welcome, <span className="text-emerald-400">{user?.name?.split(' ')[0] || 'Partner'}</span>
              </h1>
              <p className="text-slate-400 text-xs font-medium">System status: <span className="text-emerald-400 font-bold uppercase text-[9px] ml-1">Live</span></p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchDashboardData}
                className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-white/5"
              >
                <FiClock className={loading ? 'animate-spin' : ''} size={14} /> Refresh
              </button>
              <Link to="/partner/car/my-cars" className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                <FiTruck size={14} /> Manage Fleet
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] -mr-32 -mt-32" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Total Cars',
            value: stats.totalCars,
            icon: FiTruck,
            change: `${stats.activeCars} active`,
            trend: 'up',
            color: 'blue',
          },
          {
            title: 'Available Now',
            value: stats.availableCars,
            icon: FiClock,
            change: `${((stats.availableCars / stats.totalCars) * 100).toFixed(0)}% available`,
            trend: 'up',
            color: 'green',
          },
          {
            title: 'Total Bookings',
            value: stats.totalBookings,
            icon: FiCalendar,
            change: `${stats.pendingBookings} pending`,
            trend: 'up',
            color: 'purple',
          },
          {
            title: 'Total Revenue',
            value: formatCurrency(stats.totalRevenue),
            icon: FiDollarSign,
            change: `${formatCurrency(stats.monthlyRevenue)} this month`,
            trend: 'up',
            color: 'yellow',
          },
        ].map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { to: "/partner/car/my-cars", icon: FiTruck, label: "Assets", sub: "My Fleet", color: "blue" },
          { to: "/partner/car/availability", icon: FiClock, label: "Schedule", sub: "Availability", color: "emerald" },
          { to: "/partner/car/bookings", icon: FiCalendar, label: "Revenue", sub: "Bookings", color: "purple" }
        ].map((action, i) => (
          <Link key={i} to={action.to} className="group bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:translate-y-[-2px] transition-all flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl bg-${action.color}-50 flex items-center justify-center text-${action.color}-600 group-hover:bg-${action.color}-600 group-hover:text-white transition-colors`}>
              <action.icon size={18} />
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{action.label}</p>
              <p className="text-base font-black text-slate-900 tracking-tight">{action.sub}</p>
            </div>
            <div className="ml-auto opacity-0 group-hover:opacity-100 transition-all">
              <FiEye size={16} className="text-slate-300" />
            </div>
          </Link>
        ))}
      </div>

      {/* Charts & Popular Cars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm transition-all duration-300">
          <h3 className="text-lg font-black text-slate-900 tracking-tight mb-6">Revenue Analysis</h3>
          <div className="h-[250px]">
            <RevenueChart />
          </div>
        </div>

        <div className="bg-slate-900 rounded-3xl p-6 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />
          <h3 className="text-lg font-black text-white tracking-tighter mb-6 relative z-10">Premium Vehicles</h3>
          <div className="space-y-3 relative z-10">
            {popularCars.slice(0, 4).map((car, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-black text-xs">
                    0{index + 1}
                  </div>
                  <div>
                    <p className="font-bold text-white text-xs tracking-tight">{car.carInfo?.make} {car.carInfo?.model}</p>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{car.bookings} Bookings</p>
                  </div>
                </div>
                <p className="text-xs font-black text-emerald-400">{formatCurrency(car.revenue)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reservations */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-lg font-black text-slate-900 tracking-tighter">Recent Fleet Revenue</h3>
          <Link to="/partner/car/bookings" className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:translate-x-1 transition-transform italic">Audit Logs →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50/50">
                {['ID', 'Client', 'Vehicle', 'Period', 'Revenue', 'Status', ''].map(h => (
                  <th key={h} className="text-left py-4 px-6 text-[9px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recentBookings.map((booking) => (
                <tr key={booking._id} className="group hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6 text-xs font-bold text-slate-900">#{booking.bookingId}</td>
                  <td className="py-4 px-6 text-xs font-black text-slate-700">{booking.user?.name}</td>
                  <td className="py-4 px-6 text-xs font-medium text-slate-500">
                    <span className="block">{booking.car?.make}</span>
                    <span className="text-[10px] text-slate-400">{booking.car?.model}</span>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-500">
                    <span className="block text-[10px]">{formatDate(booking.bookingDetails?.startDate)}</span>
                    <span className="text-slate-300">→</span>
                    <span className="block text-[10px]">{formatDate(booking.bookingDetails?.endDate)}</span>
                  </td>
                  <td className="py-4 px-6 text-xs font-black text-emerald-600">{formatCurrency(booking.finalAmount)}</td>
                  <td className="py-4 px-6">{getStatusBadge(booking.bookingStatus)}</td>
                  <td className="py-4 px-6 text-right">
                    <Link to={`/partner/car/bookings/${booking._id}`} className="p-2 inline-flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all">
                      <FiEye size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CarPartnerDashboard;