import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEye,
  FiCalendar,
  FiDollarSign,
  FiUser,
  FiPackage,
  FiHome as FiHotel,
  FiTruck,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiSearch,
  FiFilter,
  FiDownload,
} from 'react-icons/fi';
import Table from '../../components/common/Table';
import StatusBadge from '../../components/common/StatusBadge';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../utils/formatters';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    type: '',
    sortBy: '-createdAt',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [stats, setStats] = useState([]);

  useEffect(() => {
    fetchBookings();
  }, [filters, pagination.page]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.type && { type: filters.type }),
        ...(filters.sortBy && { sortBy: filters.sortBy }),
      });

      const response = await api.get(`/user/bookings?${params}`);
      setBookings(response.data.data);
      // Fix: backend returns page/pages/total at top level
      if (response.data.page !== undefined) {
        setPagination(prev => ({
          ...prev,
          page: response.data.page,
          pages: response.data.pages,
          total: response.data.total,
        }));
      }
      setStats(response.data.stats || []);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await api.patch(`/user/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  const getBookingIcon = (type) => {
    switch (type) {
      case 'package':
        return <FiPackage className="w-4 h-4 text-blue-600" />;
      case 'hotel':
        return <FiHotel className="w-4 h-4 text-green-600" />;
      case 'car':
        return <FiTruck className="w-4 h-4 text-purple-600" />;
      case 'custom_package':
        return <FiPackage className="w-4 h-4 text-orange-600" />;
      default:
        return <FiCalendar className="w-4 h-4 text-gray-600" />;
    }
  };

  const getItemName = (booking) => {
    switch (booking.bookingType) {
      case 'package':
        return booking.package?.title;
      case 'hotel':
        return booking.hotel?.name;
      case 'car':
        return `${booking.car?.make} ${booking.car?.model}`;
      case 'custom_package':
        return `Custom Trip to ${booking.customPackage?.destination}`;
      default:
        return 'N/A';
    }
  };

  const columns = [
    {
      header: 'Booking ID',
      accessor: 'bookingId',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.bookingId}</p>
          <p className="text-xs text-gray-500">{formatDate(row.createdAt)}</p>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: 'bookingType',
      cell: (row) => (
        <div className="flex items-center gap-2">
          {getBookingIcon(row.bookingType)}
          <span className="text-sm capitalize">{row.bookingType?.replace('_', ' ')}</span>
        </div>
      ),
    },
    {
      header: 'Item',
      accessor: 'item',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{getItemName(row)}</p>
          {row.bookingType === 'hotel' && (
            <p className="text-xs text-gray-500">{row.roomType} • {row.numberOfRooms} room(s)</p>
          )}
          {row.bookingType === 'car' && (
            <p className="text-xs text-gray-500">{row.bookingDetails?.numberOfDays} days</p>
          )}
        </div>
      ),
    },
    {
      header: 'Dates',
      accessor: 'bookingDetails',
      cell: (row) => (
        <div>
          <p className="text-sm">{formatDate(row.bookingDetails?.startDate)}</p>
          <p className="text-xs text-gray-500">to {formatDate(row.bookingDetails?.endDate)}</p>
        </div>
      ),
    },
    {
      header: 'Amount',
      accessor: 'finalAmount',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{formatCurrency(row.finalAmount)}</p>
          <p className="text-xs text-gray-500 capitalize">{row.paymentStatus}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'bookingStatus',
      cell: (row) => <StatusBadge status={row.bookingStatus} />,
    },
    {
      header: 'Actions',
      accessor: '_id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/user/bookings/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          {['pending', 'confirmed'].includes(row.bookingStatus) && (
            <button
              onClick={() => handleCancelBooking(row._id)}
              className="p-1 text-red-600 hover:bg-red-50 rounded"
              title="Cancel Booking"
            >
              <FiXCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-gray-600 mt-1">View and manage all your bookings</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <p className="text-sm text-gray-600 capitalize">{stat._id} Bookings</p>
            <p className="text-2xl font-bold mt-2">{stat.count}</p>
            <p className="text-xs text-gray-500 mt-1">
              Total: {formatCurrency(stat.totalSpent)}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by booking ID..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">All Types</option>
              <option value="package">Packages</option>
              <option value="custom_package">Custom Packages</option>
              <option value="hotel">Hotels</option>
              <option value="car">Cars</option>
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              className="input-field w-32"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="-finalAmount">Highest Amount</option>
              <option value="finalAmount">Lowest Amount</option>
            </select>
            <button className="btn-secondary">
              <FiFilter className="w-4 h-4 mr-2" />
              Filter
            </button>
            <button className="btn-secondary">
              <FiDownload className="w-4 h-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="card">
        <Table
          columns={columns}
          data={bookings}
          loading={loading}
          pagination={true}
          pageSize={pagination.limit}
          totalItems={pagination.total}
          currentPage={pagination.page}
          onPageChange={(page) => setPagination({ ...pagination, page })}
        />
      </div>
    </div>
  );
};

export default MyBookings;
