import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiPackage,
  FiCalendar,
  FiUsers,
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiEye,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiArrowRight,
  FiDownload,
  FiMoreVertical,
  FiPlus,
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import StatsCard from '../../components/charts/StatsCard';
import RevenueChart from '../../components/charts/RevenueChart';
import BookingsChart from '../../components/charts/BookingsChart';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../utils/formatters';

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPackages: 0,
    totalBookings: 0,
    totalUsers: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    completedBookings: 0,
    activePackages: 0,
    newUsersToday: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [popularPackages, setPopularPackages] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [timeRange, setTimeRange] = useState('month');
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes, packagesRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard/stats'),
        api.get('/admin/bookings?limit=5&sort=-createdAt'),
        api.get('/admin/packages?sort=-bookingCount&limit=5'),
        api.get('/admin/users?limit=5&sort=-createdAt'),
      ]);

      setStats(statsRes.data.data);
      setRecentBookings(bookingsRes.data.data);
      setPopularPackages(packagesRes.data.data);
      setRecentUsers(usersRes.data.data);
    } catch (error) {
      // Only show error toast if it's not a 401 (which is handled globally in api.js)
      if (error.response?.status !== 401) {
        toast.error('Failed to fetch dashboard data');
      }
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: FiDollarSign,
      change: '+15.3%',
      trend: 'up',
      color: 'green',
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: FiCalendar,
      change: '+8.2%',
      trend: 'up',
      color: 'blue',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: FiUsers,
      change: '+5.7%',
      trend: 'up',
      color: 'purple',
    },
    {
      title: 'Active Packages',
      value: stats.activePackages || stats.totalPackages,
      icon: FiPackage,
      change: '+3.1%',
      trend: 'up',
      color: 'yellow',
    },
  ];

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { icon: FiClock, className: 'badge-warning', text: 'Pending' },
      confirmed: { icon: FiCheckCircle, className: 'badge-success', text: 'Confirmed' },
      cancelled: { icon: FiXCircle, className: 'badge-danger', text: 'Cancelled' },
      completed: { icon: FiCheckCircle, className: 'badge-info', text: 'Completed' },
    };
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <span className={`badge ${config.className}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.text}
      </span>
    );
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
      {/* Welcome Header */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-sm">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2 italic">Control Terminal</p>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight italic">
                Welcome, <span className="text-emerald-400">{user?.name?.split(' ')[0]}</span>
              </h1>
              <p className="text-slate-400 text-xs font-medium">System status: <span className="text-emerald-400 font-bold uppercase text-[9px] ml-1">Live</span></p>
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-white/5">
                <FiPlus size={14} /> New Audit
              </button>
              <button className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                <FiDownload size={14} /> Export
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

      {/* Main Content Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-black text-slate-900 italic">Revenue Flow</h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Real-time monitoring</p>
              </div>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="bg-slate-50 border-none rounded-lg px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-slate-500 focus:ring-1 focus:ring-emerald-500/20"
              >
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
              </select>
            </div>
            <div className="h-[280px]">
              <RevenueChart />
            </div>
          </div>

          {/* Recent Reservations Table */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/20">
              <h3 className="text-base font-black text-slate-900 italic">Recent Reservations</h3>
              <Link to="/admin/bookings" className="text-[9px] font-black text-emerald-600 uppercase tracking-widest hover:underline">Full Ledger →</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50/50 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="py-4 px-6 text-left">Ref</th>
                    <th className="py-4 px-6 text-left">Explorer</th>
                    <th className="py-4 px-6 text-left">Investment</th>
                    <th className="py-4 px-6 text-left">Status</th>
                    <th className="py-4 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentBookings.map((booking) => (
                    <tr key={booking._id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-900 text-xs italic">#{booking.bookingId}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-black text-[10px]">
                            {booking.user?.name?.charAt(0)}
                          </div>
                          <span className="font-black text-slate-700 text-xs tracking-tight truncate max-w-[120px]">{booking.user?.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-black text-emerald-600 text-xs tracking-tighter">{formatCurrency(booking.finalAmount)}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${booking.bookingStatus === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                          {booking.bookingStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link to={`/admin/bookings/${booking._id}`} className="p-1.5 text-slate-400 hover:text-emerald-600 transition-colors inline-block">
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

        {/* Right Column - Insights */}
        <div className="space-y-6">
          {/* Popular Packages */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <h3 className="text-sm font-black text-slate-900 italic mb-6">Popular Units</h3>
            <div className="space-y-3">
              {popularPackages.map((pkg, index) => (
                <div key={pkg._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group hover:bg-emerald-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center text-emerald-600 font-black text-xs">
                      {index + 1}
                    </div>
                    <div className="max-w-[120px]">
                      <p className="font-black text-slate-800 text-xs truncate italic">{pkg.title}</p>
                      <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">{pkg.bookingCount} units</p>
                    </div>
                  </div>
                  <p className="text-xs font-black text-slate-900">{formatCurrency(pkg.price)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* New Explorers */}
          <div className="bg-slate-900 rounded-3xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
            <h3 className="text-sm font-black text-white italic mb-6 relative z-10">New Operatives</h3>
            <div className="space-y-3 relative z-10">
              {recentUsers.map((user) => (
                <div key={user._id} className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/80 flex items-center justify-center text-white font-black text-xs">
                    {user.name?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-black text-white text-xs truncate tracking-tight">{user.name}</p>
                    <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest truncate">{user.email}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/admin/users" className="block text-center mt-6 text-[9px] font-black text-emerald-400 uppercase tracking-widest hover:text-white transition-colors relative z-10">Full Directory →</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;