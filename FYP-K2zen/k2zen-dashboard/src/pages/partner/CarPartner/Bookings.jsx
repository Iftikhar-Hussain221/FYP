import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiSearch,
  FiFilter,
  FiCalendar,
  FiUser,
  FiDollarSign,
  FiTruck,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const CarBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    carId: '',
    startDate: '',
    endDate: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [cars, setCars] = useState([]);

  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [filters, pagination.page]);

  const fetchCars = async () => {
    try {
      const response = await api.get('/partner/cars');
      setCars(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch cars');
    }
  };

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.carId && { carId: filters.carId }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
      });
      
      const response = await api.get(`/partner/cars/bookings?${params}`);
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
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await api.patch(`/partner/cars/bookings/${bookingId}/status`, { status });
      toast.success(`Booking ${status} successfully`);
      fetchBookings();
    } catch (error) {
      toast.error('Failed to update booking status');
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
      header: 'Car',
      accessor: 'car',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <FiTruck className="text-gray-400" />
          <div>
            <p className="text-sm font-medium">
              {row.car?.make} {row.car?.model}
            </p>
            <p className="text-xs text-gray-500">{row.car?.registrationNumber}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Start Date',
      accessor: 'bookingDetails.startDate',
      cell: (row) => (
        <div>
          <p className="text-sm">{formatDate(row.bookingDetails?.startDate)}</p>
          <p className="text-xs text-gray-500">
            {new Date(row.bookingDetails?.startDate).toLocaleTimeString()}
          </p>
        </div>
      ),
    },
    {
      header: 'End Date',
      accessor: 'bookingDetails.endDate',
      cell: (row) => (
        <div>
          <p className="text-sm">{formatDate(row.bookingDetails?.endDate)}</p>
          <p className="text-xs text-gray-500">
            {new Date(row.bookingDetails?.endDate).toLocaleTimeString()}
          </p>
        </div>
      ),
    },
    {
      header: 'Days',
      accessor: 'bookingDetails.numberOfDays',
      cell: (row) => (
        <p className="text-sm text-gray-900">{row.bookingDetails?.numberOfDays}</p>
      ),
    },
    {
      header: 'Amount',
      accessor: 'finalAmount',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{formatCurrency(row.finalAmount)}</p>
          <p className="text-xs text-gray-500">Paid: {row.paymentStatus}</p>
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
            to={`/partner/car/bookings/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          {row.bookingStatus === 'pending' && (
            <>
              <button
                onClick={() => handleStatusUpdate(row._id, 'confirmed')}
                className="p-1 text-green-600 hover:bg-green-50 rounded"
                title="Confirm"
              >
                <FiCheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleStatusUpdate(row._id, 'cancelled')}
                className="p-1 text-red-600 hover:bg-red-50 rounded"
                title="Cancel"
              >
                <FiXCircle className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Car Bookings</h1>
        <p className="text-gray-600 mt-1">Manage your car rental bookings</p>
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
          <div className="flex gap-3">
            <select
              value={filters.carId}
              onChange={(e) => setFilters({ ...filters, carId: e.target.value, page: 1 })}
              className="input-field w-40"
            >
              <option value="">All Cars</option>
              {cars.map((car) => (
                <option key={car._id} value={car._id}>
                  {car.make} {car.model}
                </option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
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

export default CarBookings;
