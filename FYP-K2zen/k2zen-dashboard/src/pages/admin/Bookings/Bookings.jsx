import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEye,
  FiSearch,
  FiFilter,
  FiDownload,
  FiCalendar,
  FiUser,
  FiDollarSign,
  FiClock,
  FiCheck,
  FiX,
  FiEdit3,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import UpdateStatus from './UpdateStatus';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const Bookings = ({ type: propType }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    type: propType || '',
    paymentStatus: '',
    startDate: '',
    endDate: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [summary, setSummary] = useState({
    totalAmount: 0,
    paidAmount: 0,
    pendingAmount: 0,
  });
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);

  useEffect(() => {
    if (propType) {
      setFilters(prev => ({ ...prev, type: propType }));
    } else {
      setFilters(prev => ({ ...prev, type: '' }));
    }
  }, [propType]);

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
        ...(filters.paymentStatus && { paymentStatus: filters.paymentStatus }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
      });
      
      const response = await api.get(`/admin/bookings?${params}`);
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
      setSummary(response.data.summary);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const getItemDetails = (booking) => {
    switch (booking.bookingType) {
      case 'package':
        return booking.package?.title;
      case 'hotel':
        return booking.hotel?.name;
      case 'car':
        return `${booking.car?.make} ${booking.car?.model}`;
      case 'custom_package':
        return `Custom: ${booking.customPackage?.destination}`;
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
      header: 'Customer',
      accessor: 'user',
      cell: (row) => (
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
            <FiUser className="w-4 h-4 text-primary-600" />
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{row.user?.name}</p>
            <p className="text-xs text-gray-500">{row.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: 'bookingType',
      cell: (row) => (
        <StatusBadge status={row.bookingType} />
      ),
    },
    {
      header: 'Item',
      accessor: 'package',
      cell: (row) => (
        <p className="text-sm text-gray-900">{getItemDetails(row)}</p>
      ),
    },
    {
      header: 'Dates',
      accessor: 'bookingDetails',
      cell: (row) => (
        <div>
          <p className="text-sm">
            {formatDate(row.bookingDetails?.startDate)}
          </p>
          <p className="text-xs text-gray-500">
            to {formatDate(row.bookingDetails?.endDate)}
          </p>
        </div>
      ),
    },
    {
      header: 'Amount',
      accessor: 'finalAmount',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">
            {formatCurrency(row.finalAmount)}
          </p>
          {row.discount > 0 && (
            <p className="text-xs text-green-600">
              Discount: {formatCurrency(row.discount)}
            </p>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'bookingStatus',
      cell: (row) => <StatusBadge status={row.bookingStatus} />,
    },
    {
      header: 'Payment',
      accessor: 'paymentStatus',
      cell: (row) => (
        <div>
          <StatusBadge status={row.paymentStatus} />
          <p className="text-[10px] text-gray-500 uppercase mt-1">{row.paymentMethod?.replace('_', ' ')}</p>
        </div>
      ),
    },
    {
      header: 'Actions',
      accessor: '_id',
      cell: (row) => (
        <div className="flex items-center gap-1">
          <Link
            to={`/admin/bookings/${row._id}`}
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          {(row.bookingStatus === 'pending' || row.bookingStatus === 'confirmed') && (
            <button
              onClick={() => {
                setSelectedBooking(row);
                setShowStatusModal(true);
              }}
              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
              title="Update Status"
            >
              <FiEdit3 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 capitalize">
            {propType ? `${propType.replace('_', ' ')} Bookings` : 'All Bookings'}
          </h1>
          <p className="text-gray-600 mt-1">
            {propType ? `Manage your ${propType.replace('_', ' ')} bookings` : 'Manage all system bookings'}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiCalendar className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">Total Bookings</span>
          </div>
          <p className="text-2xl font-bold">{pagination.total}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiDollarSign className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Total Amount</span>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(summary.totalAmount)}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiDollarSign className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Paid Amount</span>
          </div>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(summary.paidAmount)}
          </p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FiClock className="w-4 h-4 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-600">Pending Amount</span>
          </div>
          <p className="text-2xl font-bold text-yellow-600">
            {formatCurrency(summary.pendingAmount)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by booking ID or customer..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="approved">Approved</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Types</option>
              <option value="package">Package</option>
              <option value="hotel">Hotel</option>
              <option value="car">Car</option>
              <option value="custom_package">Custom</option>
            </select>
            <select
              value={filters.paymentStatus}
              onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">Payment</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="refunded">Refunded</option>
            </select>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value, page: 1 })}
              className="input-field w-36"
              placeholder="From"
            />
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value, page: 1 })}
              className="input-field w-36"
              placeholder="To"
            />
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

        {/* Update Status Modal */}
        {showStatusModal && (
          <UpdateStatus
            isOpen={showStatusModal}
            onClose={() => {
              setShowStatusModal(false);
              setSelectedBooking(null);
            }}
            booking={selectedBooking}
            onSuccess={fetchBookings}
          />
        )}
      </div>
    </div>
  );
};

export default Bookings;
