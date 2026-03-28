import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEye,
  FiEdit,
  FiTrash2,
  FiSearch,
  FiFilter,
  FiDownload,
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiUserPlus,
  FiMail,
  FiPhone,
  FiCalendar,
  FiDollarSign,
  FiStar,
  FiCheckCircle,
  FiXCircle,
  FiClock,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    status: '',
    sortBy: '-createdAt',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    newUsersToday: 0,
  });

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, [filters, pagination.page]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.role && { role: filters.role }),
        ...(filters.status && { status: filters.status }),
        ...(filters.sortBy && { sortBy: filters.sortBy }),
      });
      
      const response = await api.get(`/admin/users?${params}`);
      setUsers(response.data.data);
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
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/users/stats');
      setStats(response.data.data.overview || {
        totalUsers: 0,
        activeUsers: 0,
        blockedUsers: 0,
        newUsersToday: 0,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    
    try {
      await api.delete(`/admin/users/${selectedUser._id}`);
      toast.success('User deleted successfully');
      fetchUsers();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    } finally {
      setShowDeleteDialog(false);
      setSelectedUser(null);
    }
  };

  const handleToggleBlock = async (id, currentStatus) => {
    try {
      const action = currentStatus ? 'unblock' : 'block';
      const reason = !currentStatus ? prompt('Enter reason for blocking:') : '';
      
      if (!currentStatus && !reason) return;
      
      await api.patch(`/admin/users/${id}/toggle-block`, { reason });
      toast.success(`User ${action}ed successfully`);
      fetchUsers();
      fetchStats();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await api.patch(`/admin/users/${id}/toggle-active`);
      toast.success(`User ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const getUserInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const columns = [
    {
      header: 'User',
      accessor: 'name',
      cell: (row) => (
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-sm">
            {getUserInitials(row.name)}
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
          <p className="text-xs text-gray-500">
            Joined: {formatDate(row.createdAt)}
          </p>
        </div>
      ),
    },
    {
      header: 'Role',
      accessor: 'role',
      cell: (row) => (
        <StatusBadge status={row.role} />
      ),
    },
    {
      header: 'Location',
      accessor: 'city',
      cell: (row) => (
        <div>
          <p className="text-sm">{row.city || 'N/A'}</p>
          <p className="text-xs text-gray-500">{row.country || ''}</p>
        </div>
      ),
    },
    {
      header: 'Activity',
      accessor: 'stats',
      cell: (row) => (
        <div className="space-y-1">
          <p className="text-xs">
            <span className="font-medium">{row.stats?.totalBookings || 0}</span> Bookings
          </p>
          <p className="text-xs">
            <span className="font-medium">{row.stats?.totalReviews || 0}</span> Reviews
          </p>
          <p className="text-xs text-green-600">
            <FiDollarSign className="w-3 h-3 inline" />
            {formatCurrency(row.stats?.totalSpent || 0)}
          </p>
        </div>
      ),
    },
    {
      header: 'Last Login',
      accessor: 'lastLogin',
      cell: (row) => (
        <div>
          <p className="text-sm">
            {row.lastLogin ? formatDate(row.lastLogin) : 'Never'}
          </p>
          {row.lastLogin && (
            <p className="text-xs text-gray-500">
              {new Date(row.lastLogin).toLocaleTimeString()}
            </p>
          )}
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
        </div>
      ),
    },
    {
      header: 'Actions',
      accessor: '_id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/users/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          <Link
            to={`/admin/users/edit/${row._id}`}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
            title="Edit"
          >
            <FiEdit className="w-4 h-4" />
          </Link>
          {!row.isBlocked ? (
            <button
              onClick={() => handleToggleBlock(row._id, false)}
              className="p-1 text-orange-600 hover:bg-orange-50 rounded"
              title="Block User"
            >
              <FiUserX className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => handleToggleBlock(row._id, true)}
              className="p-1 text-green-600 hover:bg-green-50 rounded"
              title="Unblock User"
            >
              <FiUserCheck className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleToggleActive(row._id, row.isActive)}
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
              setSelectedUser(row);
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
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600 mt-1">Manage system users and customers</p>
        </div>
        <Link to="/admin/users/add" className="btn-primary">
          <FiUserPlus className="w-4 h-4 mr-2" />
          Add New User
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiUsers className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">Total Users</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalUsers}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiUserCheck className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Active Users</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{stats.activeUsers}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-100 rounded-lg">
              <FiUserX className="w-4 h-4 text-red-600" />
            </div>
            <span className="text-sm text-gray-600">Blocked Users</span>
          </div>
          <p className="text-2xl font-bold text-red-600">{stats.blockedUsers}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiUserPlus className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">New Today</span>
          </div>
          <p className="text-2xl font-bold text-purple-600">{stats.newUsersToday}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blocked">Blocked</option>
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              className="input-field w-32"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="name">Name A-Z</option>
              <option value="-name">Name Z-A</option>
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

      {/* Users Table */}
      <div className="card">
        <Table
          columns={columns}
          data={users}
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
        title="Delete User"
        message={`Are you sure you want to delete "${selectedUser?.name}"? This will remove all their data and cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Users;
