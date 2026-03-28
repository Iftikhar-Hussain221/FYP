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
  FiStar,
  FiMapPin,
  FiUsers,
  FiHome,
  FiCheckCircle,
  FiXCircle,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getImageUrl } from '../../../utils/formatters';

const Hotels = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    verified: '',
    city: '',
    starRating: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [cities, setCities] = useState([]);
  const [stats, setStats] = useState({
    totalHotels: 0,
    verifiedHotels: 0,
    activeHotels: 0,
    totalRooms: 0
  });

  useEffect(() => {
    fetchHotels();
    fetchFilters();
  }, [filters, pagination.page]);

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.verified && { verified: filters.verified }),
        ...(filters.city && { city: filters.city }),
        ...(filters.starRating && { starRating: filters.starRating }),
      });
      
      const response = await api.get(`/admin/hotels?${params}`);
      setHotels(response.data.data);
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
    } catch (error) {
      toast.error('Failed to fetch hotels');
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const response = await api.get('/admin/hotels/filters');
      setCities(response.data.cities || []);
    } catch (error) {
      console.error('Failed to fetch filters:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedHotel) return;
    
    try {
      await api.delete(`/admin/hotels/${selectedHotel._id}`);
      toast.success('Hotel deleted successfully');
      fetchHotels();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete hotel');
    } finally {
      setShowDeleteDialog(false);
      setSelectedHotel(null);
    }
  };

  const handleVerify = async (id) => {
    try {
      await api.patch(`/admin/hotels/${id}/verify`);
      toast.success('Hotel verified successfully');
      fetchHotels();
    } catch (error) {
      toast.error('Failed to verify hotel');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await api.patch(`/admin/hotels/${id}/toggle-status`);
      toast.success(`Hotel ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      fetchHotels();
    } catch (error) {
      toast.error('Failed to update hotel status');
    }
  };

  const columns = [
    {
      header: 'Hotel',
      accessor: 'name',
      cell: (row) => (
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center overflow-hidden">
            {row.images?.[0]?.url ? (
              <img src={getImageUrl(row.images[0].url)} alt={row.name} className="h-full w-full object-cover" />
            ) : (
              <FiHome className="w-5 h-5 text-gray-500" />
            )}
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{row.name}</p>
            <p className="text-xs text-gray-500">ID: {row._id.slice(-6)}</p>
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
      header: 'Location',
      accessor: 'location',
      cell: (row) => (
        <div className="flex items-center">
          <FiMapPin className="w-4 h-4 text-gray-400 mr-1" />
          <div>
            <p className="text-sm text-gray-900">{row.location?.city}</p>
            <p className="text-xs text-gray-500">{row.location?.area}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Rating',
      accessor: 'starRating',
      cell: (row) => (
        <div className="flex items-center">
          {[...Array(5)].map((_, i) => (
            <FiStar
              key={i}
              className={`w-4 h-4 ${
                i < row.starRating ? 'text-yellow-400 fill-current' : 'text-gray-300'
              }`}
            />
          ))}
        </div>
      ),
    },
    {
      header: 'Rooms',
      accessor: 'rooms',
      cell: (row) => (
        <div>
          <p className="text-sm text-gray-900">{row.rooms?.length || 0} Types</p>
          <p className="text-xs text-gray-500">
            Total: {row.rooms?.reduce((sum, r) => sum + r.totalRooms, 0)} rooms
          </p>
        </div>
      ),
    },
    {
      header: 'Price Range',
      accessor: 'rooms',
      cell: (row) => {
        const prices = row.rooms?.map(r => r.pricePerNight) || [];
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        return (
          <p className="text-sm text-gray-900">
            {formatCurrency(minPrice)} - {formatCurrency(maxPrice)}
          </p>
        );
      },
    },
    {
      header: 'Bookings',
      accessor: 'bookingCount',
      cell: (row) => (
        <p className="text-sm text-gray-900">{row.bookingCount || 0}</p>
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
        </div>
      ),
    },
    {
      header: 'Actions',
      accessor: '_id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/hotels/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          <Link
            to={`/admin/hotels/edit/${row._id}`}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
            title="Edit"
          >
            <FiEdit className="w-4 h-4" />
          </Link>
          {!row.verified && (
            <button
              onClick={() => handleVerify(row._id)}
              className="p-1 text-purple-600 hover:bg-purple-50 rounded"
              title="Verify Hotel"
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
              setSelectedHotel(row);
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
          <h1 className="text-2xl font-bold text-gray-900">Hotels</h1>
          <p className="text-gray-600 mt-1">Manage hotel listings and partners</p>
        </div>
        <Link to="/admin/hotels/add" className="btn-primary">
          <FiPlus className="w-4 h-4 mr-2" />
          Add New Hotel
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <p className="text-sm text-gray-600">Total Hotels</p>
          <p className="text-2xl font-bold mt-2">{stats.totalHotels || pagination.total}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Verified Hotels</p>
          <p className="text-2xl font-bold mt-2 text-green-600">
            {stats.verifiedHotels || 0}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Active Hotels</p>
          <p className="text-2xl font-bold mt-2 text-blue-600">
            {stats.activeHotels || 0}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Total Rooms</p>
          <p className="text-2xl font-bold mt-2 text-purple-600">
            {stats.totalRooms || 0}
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
              placeholder="Search hotels by name or location..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Cities</option>
              {cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <select
              value={filters.starRating}
              onChange={(e) => setFilters({ ...filters, starRating: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Ratings</option>
              <option value="5">5 Star</option>
              <option value="4">4 Star</option>
              <option value="3">3 Star</option>
              <option value="2">2 Star</option>
              <option value="1">1 Star</option>
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              value={filters.verified}
              onChange={(e) => setFilters({ ...filters, verified: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Verified</option>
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

      {/* Hotels Table */}
      <div className="card">
        <Table
          columns={columns}
          data={hotels}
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
        title="Delete Hotel"
        message={`Are you sure you want to delete "${selectedHotel?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Hotels;
