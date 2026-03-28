import React, { useState, useEffect } from 'react';
import {
  FiDollarSign,
  FiTrendingUp,
  FiCalendar,
  FiDownload,
  FiBarChart2,
  FiPieChart,
  FiTruck,
} from 'react-icons/fi';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import { formatCurrency } from '../../../utils/formatters';

const CarEarnings = () => {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('monthly');
  const [earnings, setEarnings] = useState([]);
  const [earningsByCar, setEarningsByCar] = useState([]);
  const [summary, setSummary] = useState({
    totalEarnings: 0,
    totalBookings: 0,
    averagePerBooking: 0,
  });

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1'];

  useEffect(() => {
    fetchEarnings();
  }, [period]);

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/partner/cars/earnings?period=${period}`);
      setEarnings(response.data.data.earnings || []);
      setEarningsByCar(response.data.data.earningsByCar || []);
      setSummary(response.data.data.summary || {});
    } catch (error) {
      toast.error('Failed to fetch earnings data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    toast.success('Exporting earnings report...');
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Earnings Report</h1>
          <p className="text-gray-600 mt-1">Track your car rental revenue and performance</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="input-field w-32"
          >
            <option value="daily">Daily</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
          <button onClick={handleExport} className="btn-secondary">
            <FiDownload className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiDollarSign className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Total Earnings</span>
          </div>
          <p className="text-3xl font-bold text-green-600">{formatCurrency(summary.totalEarnings)}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiTrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">Total Bookings</span>
          </div>
          <p className="text-3xl font-bold text-blue-600">{summary.totalBookings}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiBarChart2 className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">Average per Booking</span>
          </div>
          <p className="text-3xl font-bold text-purple-600">{formatCurrency(summary.averagePerBooking)}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={earnings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="_id"
                  tickFormatter={(value) => {
                    if (period === 'monthly') return `${value.month}/${value.year}`;
                    if (period === 'daily') return `${value.day}/${value.month}`;
                    return value.year;
                  }}
                  stroke="#6B7280"
                  fontSize={12}
                />
                <YAxis stroke="#6B7280" fontSize={12} />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalRevenue"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  name="Revenue"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Earnings by Car */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Earnings by Car</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={earningsByCar}
                  dataKey="revenue"
                  nameKey="carModel"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ carModel, percent }) => `${carModel} (${(percent * 100).toFixed(0)}%)`}
                >
                  {earningsByCar.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Earnings by Car Table */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Earnings Breakdown by Car</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="table-header">Car</th>
                <th className="table-header">Registration</th>
                <th className="table-header">Bookings</th>
                <th className="table-header">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {earningsByCar.map((item, index) => (
                <tr key={index}>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <FiTruck className="text-gray-400" />
                      <span className="font-medium">{item.carModel}</span>
                    </div>
                  </td>
                  <td className="table-cell">{item.registrationNumber}</td>
                  <td className="table-cell">{item.bookings}</td>
                  <td className="table-cell font-medium text-green-600">
                    {formatCurrency(item.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Period Breakdown */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">{period.charAt(0).toUpperCase() + period.slice(1)} Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="table-header">Period</th>
                <th className="table-header">Bookings</th>
                <th className="table-header">Revenue</th>
                <th className="table-header">Average</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {earnings.map((item, index) => (
                <tr key={index}>
                  <td className="table-cell font-medium">
                    {period === 'monthly' && `${item._id.month}/${item._id.year}`}
                    {period === 'daily' && `${item._id.day}/${item._id.month}/${item._id.year}`}
                    {period === 'yearly' && item._id.year}
                  </td>
                  <td className="table-cell">{item.totalBookings}</td>
                  <td className="table-cell font-medium text-green-600">
                    {formatCurrency(item.totalRevenue)}
                  </td>
                  <td className="table-cell">{formatCurrency(item.averageBookingValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CarEarnings;