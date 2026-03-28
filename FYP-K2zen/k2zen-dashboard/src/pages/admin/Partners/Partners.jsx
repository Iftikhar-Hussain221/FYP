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
  FiUsers,
  FiCheckCircle,
  FiXCircle,
  FiStar,
  FiBriefcase,
  FiMail,
  FiPhone,
  FiMapPin,
  FiDollarSign,
  FiClock,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const Partners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    verified: '',
    status: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [stats, setStats] = useState({
    totalPartners: 0,
    verifiedPartners: 0,
    activePartners: 0,
    blockedPartners: 0,
  });

  useEffect(() => {
    fetchPartners();
    fetchStats();
  }, [filters, pagination.page]);

  const fetchPartners = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.type && { type: filters.type }),
        ...(filters.verified && { verified: filters.verified }),
        ...(filters.status && { status: filters.status }),
      });
      
      const response = await api.get(`/admin/partners?${params}`);
      setPartners(response.data.data);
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
      toast.error('Failed to fetch partners');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/partners/stats');
      setStats(response.data.data.overview || {
        totalPartners: 0,
        verifiedPartners: 0,
        activePartners: 0,
        blockedPartners: 0,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedPartner) return;
    
    try {
      await api.delete(`/admin/partners/${selectedPartner._id}`);
      toast.success('Partner deleted successfully');
      fetchPartners();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete partner');
    } finally {
      setShowDeleteDialog(false);
      setSelectedPartner(null);
    }
  };

  const handleVerify = async (id) => {
    try {
      await api.patch(`/admin/partners/${id}/verify`);
      toast.success('Partner verified successfully');
      fetchPartners();
      fetchStats();
    } catch (error) {
      toast.error('Failed to verify partner');
    }
  };

  const handleToggleStatus = async (id, action, reason = '') => {
    try {
      await api.patch(`/admin/partners/${id}/toggle-status`, { action, reason });
      toast.success(`Partner ${action}ed successfully`);
      fetchPartners();
      fetchStats();
    } catch (error) {
      toast.error(`Failed to ${action} partner`);
    }
  };

  const getPartnerTypeIcon = (role) => {
    switch (role) {
      case 'hotel_partner':
        return '🏨';
      case 'car_partner':
        return '🚗';
      default:
        return '👤';
    }
  };

  const columns = [
    {
      header: 'Partner',
      accessor: 'name',
      cell: (row) => (
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-lg">
            {getPartnerTypeIcon(row.role)}
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{row.name}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <FiMail className="w-3 h-3" />
              {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: 'role',
      cell: (row) => (
        <div>
          <StatusBadge status={row.role === 'hotel_partner' ? 'hotel' : 'car'} />
          <p className="text-xs text-gray-500 mt-1">
            {row.partnerDetails?.companyName}
          </p>
        </div>
      ),
    },
    {
      header: 'Contact',
      accessor: 'phone',
      cell: (row) => (
        <div className="space-y-1">
          {row.phone && (
            <p className="text-sm flex items-center gap-1">
              <FiPhone className="w-3 h-3 text-gray-400" />
              {row.phone}
            </p>
          )}
          {row.address && (
            <p className="text-xs flex items-center gap-1 text-gray-500">
              <FiMapPin className="w-3 h-3" />
              {row.address}
            </p>
          )}
        </div>
      ),
    },
    {
      header: 'License',
      accessor: 'partnerDetails',
      cell: (row) => (
        <div>
          <p className="text-sm font-medium">{row.partnerDetails?.licenseNumber || 'N/A'}</p>
          <p className="text-xs text-gray-500">GST: {row.partnerDetails?.gstNumber || 'N/A'}</p>
        </div>
      ),
    },
    {
      header: 'Stats',
      accessor: 'stats',
      cell: (row) => (
        <div className="space-y-1">
          <p className="text-xs">
            <span className="font-medium">{row.stats?.totalHotels || 0}</span> Hotels
          </p>
          <p className="text-xs">
            <span className="font-medium">{row.stats?.totalCars || 0}</span> Cars
          </p>
          <p className="text-xs">
            <span className="font-medium">{row.stats?.totalBookings || 0}</span> Bookings
          </p>
          <p className="text-xs text-green-600">
            <FiDollarSign className="w-3 h-3 inline" />
            {formatCurrency(row.stats?.totalRevenue || 0)}
          </p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (row) => (
        <div className="space-y-1">
          <StatusBadge status={row.isActive ? 'active' : 'inactive'} />
          {row.isBlocked && <StatusBadge status="blocked" />}
          {row.partnerDetails?.verified && (
            <span className="badge badge-success ml-1">Verified</span>
          )}
        </div>
      ),
    },
    {
      header: 'Joined',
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
            to={`/admin/partners/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          <Link
            to={`/admin/partners/edit/${row._id}`}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
            title="Edit"
          >
            <FiEdit className="w-4 h-4" />
          </Link>
          {!row.partnerDetails?.verified && (
            <button
              onClick={() => handleVerify(row._id)}
              className="p-1 text-purple-600 hover:bg-purple-50 rounded"
              title="Verify Partner"
            >
              <FiCheckCircle className="w-4 h-4" />
            </button>
          )}
          {!row.isBlocked ? (
            <button
              onClick={() => {
                const reason = prompt('Enter reason for blocking:');
                if (reason) handleToggleStatus(row._id, 'block', reason);
              }}
              className="p-1 text-orange-600 hover:bg-orange-50 rounded"
              title="Block Partner"
            >
              <FiXCircle className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => handleToggleStatus(row._id, 'unblock')}
              className="p-1 text-green-600 hover:bg-green-50 rounded"
              title="Unblock Partner"
            >
              <FiCheckCircle className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => {
              setSelectedPartner(row);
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
          <h1 className="text-2xl font-bold text-gray-900">Partners</h1>
          <p className="text-gray-600 mt-1">Manage hotel and car partners</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/partners/create/hotel" className="btn-primary">
            <FiPlus className="w-4 h-4 mr-2" />
            Add Hotel Partner
          </Link>
          <Link to="/admin/partners/create/car" className="btn-primary">
            <FiPlus className="w-4 h-4 mr-2" />
            Add Car Partner
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiUsers className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">Total Partners</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalPartners}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiStar className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Verified</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{stats.verifiedPartners}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiCheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Active</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{stats.activePartners}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-100 rounded-lg">
              <FiXCircle className="w-4 h-4 text-red-600" />
            </div>
            <span className="text-sm text-gray-600">Blocked</span>
          </div>
          <p className="text-2xl font-bold text-red-600">{stats.blockedPartners}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or company..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Types</option>
              <option value="hotel">Hotel Partners</option>
              <option value="car">Car Partners</option>
            </select>
            <select
              value={filters.verified}
              onChange={(e) => setFilters({ ...filters, verified: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">Verification</option>
              <option value="true">Verified</option>
              <option value="false">Not Verified</option>
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blocked">Blocked</option>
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

      {/* Partners Table */}
      <div className="card">
        <Table
          columns={columns}
          data={partners}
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
        title="Delete Partner"
        message={`Are you sure you want to delete "${selectedPartner?.name}"? This will also remove all their hotels/cars and cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Partners;
