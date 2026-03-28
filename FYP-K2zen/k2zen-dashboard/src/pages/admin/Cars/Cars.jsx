import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiSearch,
  FiFilter,
  FiDownload,
  FiTruck,
  FiUsers,
  FiDollarSign,
  FiMapPin,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiImage,
  FiBriefcase
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getImageUrl } from '../../../utils/formatters';

const Cars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    verified: '',
    category: '',
    transmission: '',
    fuelType: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    transmissions: [],
    fuelTypes: [],
  });
  const [stats, setStats] = useState({
    totalCars: 0,
    verifiedCars: 0,
    activeCars: 0,
    availableCars: 0,
    totalBookings: 0,
    avgPrice: 0
  });

  useEffect(() => {
    fetchCars();
    fetchFilters();
  }, [filters, pagination.page]);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.verified && { verified: filters.verified }),
        ...(filters.category && { category: filters.category }),
        ...(filters.transmission && { transmission: filters.transmission }),
        ...(filters.fuelType && { fuelType: filters.fuelType }),
      });
      
      const response = await api.get(`/admin/cars?${params}`);
      setCars(response.data.data);
      // Fix: backend returns page/pages/total at top level
      if (response.data.page !== undefined) {
        setPagination(prev => ({
          ...prev,
          page: response.data.page,
          pages: response.data.pages,
          total: response.data.total,
        }));
      }
      if (response.data.stats) {
        setStats(response.data.stats);
      }
      setFilterOptions(response.data.filters || {
        categories: [],
        transmissions: [],
        fuelTypes: [],
      });
    } catch (error) {
      toast.error('Failed to fetch cars');
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const response = await api.get('/admin/cars/filters');
      setFilterOptions(response.data.filters || {
        categories: [],
        transmissions: [],
        fuelTypes: [],
      });
    } catch (error) {
      console.error('Failed to fetch filters:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedCar) return;
    
    try {
      await api.delete(`/admin/cars/${selectedCar._id}`);
      toast.success('Car deleted successfully');
      fetchCars();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete car');
    } finally {
      setShowDeleteDialog(false);
      setSelectedCar(null);
    }
  };

  const handleVerify = async (id) => {
    try {
      await api.patch(`/admin/cars/${id}/verify`);
      toast.success('Car verified successfully');
      fetchCars();
    } catch (error) {
      toast.error('Failed to verify car');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await api.patch(`/admin/cars/${id}/toggle-status`);
      toast.success(`Car ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      fetchCars();
    } catch (error) {
      toast.error('Failed to update car status');
    }
  };



  const columns = [
    {
      header: 'Car',
      accessor: 'model',
      cell: (row) => (
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-lg bg-gray-50 text-gray-400 flex items-center justify-center overflow-hidden border">
            {row.images?.[0]?.url ? (
              <img src={getImageUrl(row.images[0].url)} alt={row.model} className="h-full w-full object-cover" />
            ) : (
              <FiImage className="w-6 h-6" />
            )}
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">
              {row.make} {row.model} ({row.year})
            </p>
            <p className="text-xs text-gray-500">Reg: {row.registrationNumber}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Partner',
      accessor: 'partner',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.partner?.name}</p>
          <p className="text-xs text-gray-500">{row.partner?.email}</p>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'category',
      cell: (row) => (
        <span className="text-sm capitalize font-medium">{row.category}</span>
      ),
    },
    {
      header: 'Capacity',
      accessor: 'capacity',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <FiUsers className="text-gray-400" />
          <span className="text-sm">{row.capacity?.seats} seats</span>
          {row.capacity?.luggage > 0 && (
            <span className="text-xs text-gray-500">({row.capacity.luggage} luggage)</span>
          )}
        </div>
      ),
    },
    {
      header: 'Price',
      accessor: 'pricePerDay',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">
            {formatCurrency(row.pricePerDay)}<span className="text-xs text-gray-500">/day</span>
          </p>
          {row.priceWithDriver && (
            <p className="text-xs text-green-600">With driver: {formatCurrency(row.priceWithDriver)}</p>
          )}
        </div>
      ),
    },
    {
      header: 'Details',
      accessor: 'transmission',
      cell: (row) => (
        <div>
          <p className="text-sm capitalize">{row.transmission}</p>
          <p className="text-xs text-gray-500 capitalize">{row.fuelType}</p>
        </div>
      ),
    },
    {
      header: 'Location',
      accessor: 'location',
      cell: (row) => (
        <div className="flex items-center">
          <FiMapPin className="w-4 h-4 text-gray-400 mr-1" />
          <span className="text-sm">{row.location?.city || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'verified',
      cell: (row) => (
        <div className="space-y-1">
          <StatusBadge status={row.isActive ? 'active' : 'inactive'} />
          {row.verified && (
            <span className="badge badge-success ml-1">Verified</span>
          )}
          {row.availability ? (
            <span className="badge badge-success">Available</span>
          ) : (
            <span className="badge badge-warning">Unavailable</span>
          )}
        </div>
      ),
    },
    {
      header: 'Bookings',
      accessor: 'bookingCount',
      cell: (row) => (
        <p className="text-sm text-gray-900">{row.bookingCount || 0}</p>
      ),
    },
    {
      header: 'Actions',
      accessor: '_id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/cars/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          <Link
            to={`/admin/cars/edit/${row._id}`}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
            title="Edit"
          >
            <FiEdit className="w-4 h-4" />
          </Link>
          {!row.verified && (
            <button
               onClick={() => handleVerify(row._id)}
              className="p-1 text-purple-600 hover:bg-purple-50 rounded"
              title="Verify Car"
            >
              <FiCheckCircle className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleToggleStatus(row._id, row.isActive)}
            className={`p-1 rounded ${
              row.isActive
                ? 'text-orange-600 hover:bg-orange-50'
                : 'text-green-600 hover:bg-green-50'
            }`}
            title={row.isActive ? 'Deactivate' : 'Activate'}
          >
            {row.isActive ? <FiXCircle className="w-4 h-4" /> : <FiCheckCircle className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              setSelectedCar(row);
              setShowDeleteDialog(true);
            }}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
            title="Delete"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cars</h1>
          <p className="text-gray-600 mt-1">Manage car listings and rentals</p>
        </div>
        <Link to="/admin/cars/add" className="btn-primary">
          <FiPlus className="w-4 h-4 mr-2" />
          Add New Car
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <p className="text-sm text-gray-600">Total Cars</p>
          <p className="text-2xl font-bold mt-2">{stats.totalCars || pagination.total}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Verified Cars</p>
          <p className="text-2xl font-bold mt-2 text-green-600">
            {stats.verifiedCars || 0}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Active Cars</p>
          <p className="text-2xl font-bold mt-2 text-blue-600">
            {stats.activeCars || 0}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Available Now</p>
          <p className="text-2xl font-bold mt-2 text-purple-600">
            {stats.availableCars || 0}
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
              placeholder="Search by model, make, or registration..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">All Types</option>
              {filterOptions.categories?.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <select
              value={filters.transmission}
              onChange={(e) => setFilters({ ...filters, transmission: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">Transmission</option>
              {filterOptions.transmissions?.map(trans => (
                <option key={trans} value={trans}>{trans}</option>
              ))}
            </select>
            <select
              value={filters.fuelType}
              onChange={(e) => setFilters({ ...filters, fuelType: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">Fuel Type</option>
              {filterOptions.fuelTypes?.map(fuel => (
                <option key={fuel} value={fuel}>{fuel}</option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              value={filters.verified}
              onChange={(e) => setFilters({ ...filters, verified: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">Verification</option>
              <option value="true">Verified</option>
              <option value="false">Not Verified</option>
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

      {/* Cars Table */}
      <div className="card">
        <Table
          columns={columns}
          data={cars}
          loading={loading}
          pagination={true}
          pageSize={pagination.limit}
          totalItems={pagination.total}
          currentPage={pagination.page}
          onPageChange={(page) => setPagination({ ...pagination, page })}
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Car"
        message={`Are you sure you want to delete "${selectedCar?.make} ${selectedCar?.model} (${selectedCar?.registrationNumber})"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Cars;
