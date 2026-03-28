import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiHome,
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiTrendingUp,
  FiEye,
  FiStar,
  FiPlus,
  FiArrowRight,
} from 'react-icons/fi';
import { useAuth } from '../../../hooks/useAuth';
import StatsCard from '../../../components/charts/StatsCard';
import RevenueChart from '../../../components/charts/RevenueChart';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const HotelPartnerDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalHotels: 0,
    activeHotels: 0,
    verifiedHotels: 0,
    totalBookings: 0,
    totalRevenue: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    completedBookings: 0,
    monthlyRevenue: 0,
    yearlyRevenue: 0,
    recentActivity: [],
  });
  const [recentBookings, setRecentBookings] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/partner/hotels/dashboard/stats');
      setStats(response.data.data);

      // Fetch recent bookings
      const bookingsRes = await api.get('/partner/hotels/recent-bookings');
      setRecentBookings(bookingsRes.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Hotels',
      value: stats.totalHotels,
      icon: FiHome,
      change: `${stats.activeHotels} active`,
      trend: 'up',
      color: 'blue',
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: FiCalendar,
      change: `${stats.pendingBookings} pending`,
      trend: 'up',
      color: 'green',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: FiDollarSign,
      change: `${formatCurrency(stats.monthlyRevenue)} this month`,
      trend: 'up',
      color: 'purple',
    },
    {
      title: 'Verification',
      value: `${stats.verifiedHotels}/${stats.totalHotels}`,
      icon: FiStar,
      change: 'Verified hotels',
      trend: 'up',
      color: 'yellow',
    },
  ];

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
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2 italic">Hospitality Portal</p>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight italic">
                Welcome, <span className="text-emerald-400">{user?.name?.split(' ')[0] || 'Hotelier'}</span>
              </h1>
              <p className="text-slate-400 text-xs font-medium tracking-tight">Status: <span className="text-emerald-400 font-bold uppercase text-[9px] ml-1">Active</span></p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchDashboardData}
                className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/5"
              >
                <FiClock className={loading ? 'animate-spin' : ''} size={16} />
              </button>
              <button className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20">
                <FiCalendar size={14} /> Availability
              </button>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] -mr-32 -mt-32" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { to: "/partner/hotel/my-hotel", icon: FiHome, label: "Identity", sub: "My Hotel", color: "blue" },
          { to: "/partner/hotel/rooms", icon: FiUsers, label: "Inventory", sub: "Rooms", color: "emerald" },
          { to: "/partner/hotel/bookings", icon: FiCalendar, label: "Operations", sub: "Bookings", color: "purple" }
        ].map((action, i) => (
          <Link key={i} to={action.to} className="group bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-500 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-500`}>
              <action.icon size={18} />
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{action.label}</p>
              <p className="text-sm font-black text-slate-900 tracking-tight">{action.sub}</p>
            </div>
            <div className="ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
              <FiArrowRight size={14} className="text-emerald-500" />
            </div>
          </Link>
        ))}
      </div>

      {/* Charts & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 italic mb-6">Revenue Stream</h3>
          <div className="h-[280px]">
            <RevenueChart />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col">
          <h3 className="text-sm font-black text-slate-900 italic mb-6">Reservation Funnel</h3>
          <div className="flex-1 space-y-2">
            {[
              { icon: FiClock, label: 'Pending', val: stats.pendingBookings, color: 'text-amber-500', bg: 'bg-amber-50/50' },
              { icon: FiCheckCircle, label: 'Confirmed', val: stats.confirmedBookings, color: 'text-emerald-500', bg: 'bg-emerald-50/50' },
              { icon: FiTrendingUp, label: 'Completed', val: stats.completedBookings, color: 'text-blue-500', bg: 'bg-blue-50/50' },
              { icon: FiXCircle, label: 'Cancelled', val: stats.cancelledBookings || 0, color: 'text-rose-500', bg: 'bg-rose-50/50' }
            ].map((s, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl group hover:bg-white hover:shadow-sm transition-all border border-transparent hover:border-slate-100">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${s.bg} ${s.color} flex items-center justify-center`}>
                    <s.icon size={14} />
                  </div>
                  <span className="text-xs font-bold text-slate-600">{s.label}</span>
                </div>
                <span className="text-lg font-black text-slate-900">{s.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reservations */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/20">
          <h3 className="text-sm font-black text-slate-900 italic">Recent Room Bookings</h3>
          <Link to="/partner/hotel/bookings" className="text-[9px] font-black text-emerald-600 uppercase tracking-widest hover:underline">Audit Ledger →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50/50 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                <th className="py-4 px-6 text-left">Ref</th>
                <th className="py-4 px-6 text-left">Guest</th>
                <th className="py-4 px-6 text-left">Inventory</th>
                <th className="py-4 px-6 text-left">Period</th>
                <th className="py-4 px-6 text-left">Investment</th>
                <th className="py-4 px-6 text-left">Status</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs">
              {recentBookings.map((booking) => (
                <tr key={booking._id} className="group hover:bg-emerald-50/20 transition-colors">
                  <td className="py-4 px-6 font-bold text-slate-900 italic">#{booking.bookingId}</td>
                  <td className="py-4 px-6 font-black text-slate-700 tracking-tight">{booking.user?.name}</td>
                  <td className="py-4 px-6 font-medium text-slate-500">{booking.roomType}</td>
                  <td className="py-4 px-6">
                    <span className="text-slate-400 font-bold">{formatDate(booking.bookingDetails?.startDate)}</span>
                    <span className="mx-2 text-slate-300">→</span>
                    <span className="text-slate-400 font-bold">{formatDate(booking.bookingDetails?.endDate)}</span>
                  </td>
                  <td className="py-4 px-6 font-black text-emerald-600 tracking-tighter">{formatCurrency(booking.finalAmount)}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${booking.bookingStatus === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                      }`}>
                      {booking.bookingStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Link to={`/partner/hotel/bookings/${booking._id}`} className="p-1.5 text-slate-400 hover:text-emerald-600 transition-colors inline-block">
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

export default HotelPartnerDashboard;