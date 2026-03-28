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
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiPackage,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getImageUrl } from '../../../utils/formatters';

const Packages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    category: '',
    destination: '',
    sortBy: '-createdAt',
  });
  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    try {
      const [catRes, destRes] = await Promise.all([
        api.get('/admin/categories'),
        api.get('/admin/destinations')
      ]);
      setCategories(catRes.data.data);
      setDestinations(destRes.data.data);
    } catch (error) {
      console.error('Failed to fetch metadata');
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [filters, pagination.page]);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.category && { category: filters.category }),
        ...(filters.destination && { destination: filters.destination }),
        sortBy: filters.sortBy,
      });

      const response = await api.get(`/admin/packages?${params}`);
      setPackages(response.data.data || []);
      // Backend returns page/pages/total at top level, not nested under 'pagination'
      if (response.data.page !== undefined) {
        setPagination(prev => ({
          ...prev,
          page: response.data.page,
          pages: response.data.pages,
          total: response.data.total,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch packages');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedPackage) return;

    try {
      await api.delete(`/admin/packages/${selectedPackage._id}`);
      toast.success('Package deleted successfully');
      fetchPackages();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete package');
    } finally {
      setShowDeleteDialog(false);
      setSelectedPackage(null);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await api.patch(`/admin/packages/${id}/toggle-status`);
      toast.success(`Package ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      fetchPackages();
    } catch (error) {
      toast.error('Failed to update package status');
    }
  };

  const columns = [
    {
      header: 'Package',
      accessor: 'title',
      cell: (row) => (
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center overflow-hidden">
            {row.images?.[0]?.url ? (
              <img src={getImageUrl(row.images[0].url)} alt={row.title} className="h-full w-full object-cover" />
            ) : (
              <FiPackage className="w-5 h-5 text-gray-500" />
            )}
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{row.title}</p>
            <p className="text-xs text-gray-500">ID: {row._id.slice(-6)}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'category',
      render: (val) => <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[9px] uppercase tracking-tighter border border-slate-200">{val}</span>
    },
    {
      header: 'Destination',
      accessor: 'destination',
      render: (val) => <span className="flex items-center gap-1 text-slate-500 font-medium tracking-tight text-[11px]"><FiMap size={10} className="text-emerald-500" />{val}</span>
    },
    {
      header: 'Price',
      accessor: 'price',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{formatCurrency(row.price)}</p>
          {row.discountPrice && (
            <p className="text-xs text-green-600">Discount: {formatCurrency(row.discountPrice)}</p>
          )}
        </div>
      ),
    },
    {
      header: 'Duration',
      accessor: 'duration',
      cell: (row) => (
        <p className="text-sm text-gray-900">{row.duration} Days</p>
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
      header: 'Rating',
      accessor: 'rating',
      cell: (row) => (
        <div className="flex items-center">
          <FiStar className="w-4 h-4 text-yellow-400 mr-1" />
          <span className="text-sm text-gray-900">{row.rating || 0}</span>
          <span className="text-xs text-gray-500 ml-1">({row.reviewCount || 0})</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'isActive',
      cell: (row) => (
        <StatusBadge status={row.isActive ? 'active' : 'inactive'} />
      ),
    },
    {
      header: 'Created',
      accessor: 'createdAt',
      cell: (row) => (
        <p className="text-sm text-gray-600">{formatDate(row.createdAt)}</p>
      ),
    },
    {
      header: 'Actions',
      accessor: '_id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/packages/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          <Link
            to={`/admin/packages/edit/${row._id}`}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
            title="Edit"
          >
            <FiEdit className="w-4 h-4" />
          </Link>
          <button
            onClick={() => handleToggleStatus(row._id, row.isActive)}
            className={`p-1 rounded ${row.isActive
              ? 'text-orange-600 hover:bg-orange-50'
              : 'text-green-600 hover:bg-green-50'
              }`}
            title={row.isActive ? 'Deactivate' : 'Activate'}
          >
            {row.isActive ? <FiXCircle className="w-4 h-4" /> : <FiCheckCircle className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              setSelectedPackage(row);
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
          <h1 className="text-2xl font-bold text-gray-900">Packages</h1>
          <p className="text-gray-600 mt-1">Manage your tour packages</p>
        </div>
        <Link to="/admin/packages/add" className="btn-primary">
          <FiPlus className="w-4 h-4 mr-2" />
          Add New Package
        </Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search packages..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">Category</option>
              {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
            </select>
            <select
              value={filters.destination}
              onChange={(e) => setFilters({ ...filters, destination: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">Destination</option>
              {destinations.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              className="input-field w-40"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="-price">Price: High to Low</option>
              <option value="price">Price: Low to High</option>
              <option value="-bookingCount">Most Booked</option>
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

      {/* Packages Table */}
      <div className="card">
        <Table
          columns={columns}
          data={packages}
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
        title="Delete Package"
        message={`Are you sure you want to delete "${selectedPackage?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Packages;