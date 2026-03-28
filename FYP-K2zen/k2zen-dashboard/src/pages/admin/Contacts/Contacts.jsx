import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEye,
  FiTrash2,
  FiSearch,
  FiFilter,
  FiDownload,
  FiMail,
  FiPhone,
  FiUser,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiMessageSquare,
  FiTag,
  FiStar,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatDate, formatDateTime } from '../../../utils/formatters';

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    sortBy: '-createdAt',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    resolved: 0,
    urgent: 0,
  });

  useEffect(() => {
    fetchContacts();
    fetchStats();
  }, [filters, pagination.page]);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.sortBy && { sortBy: filters.sortBy }),
      });
      
      const response = await api.get(`/admin/contacts?${params}`);
      setContacts(response.data.data);
      if (response.data.pagination) {
        setPagination(prev => ({
          ...prev,
          page: response.data.pagination.page,
          pages: response.data.pagination.pages,
          total: response.data.pagination.total,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/contacts/stats');
      const data = response.data.data;
      if (data && data.overview && data.overview[0]) {
        const overview = data.overview[0];
        setStats({
          total: overview.total || 0,
          new: overview.new || 0,
          inProgress: overview.inProgress || 0,
          resolved: overview.resolved || 0,
          urgent: overview.urgent || 0,
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedContact) return;
    
    try {
      await api.delete(`/admin/contacts/${selectedContact._id}`);
      toast.success('Message deleted successfully');
      fetchContacts();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete message');
    } finally {
      setShowDeleteDialog(false);
      setSelectedContact(null);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.patch(`/admin/contacts/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchContacts();
      fetchStats();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handlePriorityUpdate = async (id, priority) => {
    try {
      await api.patch(`/admin/contacts/${id}/priority`, { priority });
      toast.success(`Priority updated to ${priority}`);
      fetchContacts();
      fetchStats();
    } catch (error) {
      toast.error('Failed to update priority');
    }
  };

  const handleAssign = async (id) => {
    const adminId = prompt('Enter admin user ID to assign:');
    if (!adminId) return;
    
    try {
      await api.patch(`/admin/contacts/${id}/assign`, { assignedTo: adminId });
      toast.success('Contact assigned successfully');
      fetchContacts();
    } catch (error) {
      toast.error('Failed to assign contact');
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'urgent':
        return <FiAlertCircle className="w-4 h-4 text-red-500" />;
      case 'high':
        return <FiAlertCircle className="w-4 h-4 text-orange-500" />;
      case 'medium':
        return <FiClock className="w-4 h-4 text-yellow-500" />;
      case 'low':
        return <FiClock className="w-4 h-4 text-green-500" />;
      default:
        return <FiTag className="w-4 h-4 text-gray-500" />;
    }
  };

  const columns = [
    {
      header: 'From',
      accessor: 'name',
      cell: (row) => (
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
            <FiUser className="w-5 h-5 text-primary-600" />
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
      header: 'Subject',
      accessor: 'subject',
      cell: (row) => (
        <div className="max-w-xs">
          <p className="text-sm font-medium text-gray-900 truncate">{row.subject}</p>
          <p className="text-xs text-gray-500 truncate">{row.message.substring(0, 50)}...</p>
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
          {row.user && (
            <p className="text-xs text-gray-500">
              Registered User
            </p>
          )}
        </div>
      ),
    },
    {
      header: 'Priority',
      accessor: 'priority',
      cell: (row) => (
        <div className="flex items-center gap-2">
          {getPriorityIcon(row.priority)}
          <span className={`text-sm capitalize ${
            row.priority === 'urgent' ? 'text-red-600 font-medium' :
            row.priority === 'high' ? 'text-orange-600' :
            row.priority === 'medium' ? 'text-yellow-600' :
            'text-green-600'
          }`}>
            {row.priority}
          </span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (row) => (
        <StatusBadge status={row.status} />
      ),
    },
    {
      header: 'Assigned To',
      accessor: 'assignedTo',
      cell: (row) => (
        <div>
          {row.assignedTo ? (
            <p className="text-sm font-medium">{row.assignedTo.name}</p>
          ) : (
            <span className="text-sm text-gray-400">Unassigned</span>
          )}
        </div>
      ),
    },
    {
      header: 'Date',
      accessor: 'createdAt',
      cell: (row) => (
        <div>
          <p className="text-sm text-gray-900">{formatDate(row.createdAt)}</p>
          <p className="text-xs text-gray-500">
            {new Date(row.createdAt).toLocaleTimeString()}
          </p>
        </div>
      ),
    },
    {
      header: 'Actions',
      accessor: '_id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/contacts/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          {row.status === 'new' && (
            <button
              onClick={() => handleStatusUpdate(row._id, 'in_progress')}
              className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
              title="Mark In Progress"
            >
              <FiClock className="w-4 h-4" />
            </button>
          )}
          {row.status !== 'resolved' && (
            <button
              onClick={() => handleStatusUpdate(row._id, 'resolved')}
              className="p-1 text-green-600 hover:bg-green-50 rounded"
              title="Mark Resolved"
            >
              <FiCheckCircle className="w-4 h-4" />
            </button>
          )}
          {!row.assignedTo && (
            <button
              onClick={() => handleAssign(row._id)}
              className="p-1 text-purple-600 hover:bg-purple-50 rounded"
              title="Assign"
            >
              <FiUser className="w-4 h-4" />
            </button>
          )}
          <select
            value={row.priority}
            onChange={(e) => handlePriorityUpdate(row._id, e.target.value)}
            className="text-xs border rounded p-1 w-20"
            title="Change Priority"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <button
            onClick={() => {
              setSelectedContact(row);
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
          <h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1>
          <p className="text-gray-600 mt-1">Manage customer inquiries and support tickets</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiMail className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">Total Messages</span>
          </div>
          <p className="text-2xl font-bold">{stats.total}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FiStar className="w-4 h-4 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-600">New</span>
          </div>
          <p className="text-2xl font-bold text-yellow-600">{stats.new}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiClock className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">In Progress</span>
          </div>
          <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiCheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Resolved</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-100 rounded-lg">
              <FiAlertCircle className="w-4 h-4 text-red-600" />
            </div>
            <span className="text-sm text-gray-600">Urgent</span>
          </div>
          <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or subject..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}
              className="input-field w-28"
            >
              <option value="">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              className="input-field w-32"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="-priority">Highest Priority</option>
              <option value="priority">Lowest Priority</option>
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

      {/* Contacts Table */}
      <div className="card">
        <Table
          columns={columns}
          data={contacts}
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
        title="Delete Message"
        message="Are you sure you want to delete this message? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Contacts;
