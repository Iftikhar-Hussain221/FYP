import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiDollarSign,
  FiSearch,
  FiFilter,
  FiDownload,
  FiUser,
  FiMapPin,
  FiPlus,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const CustomPackages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    destination: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    fetchCustomPackages();
  }, [filters, pagination.page]);

  const fetchCustomPackages = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.status && { status: filters.status }),
        ...(filters.destination && { destination: filters.destination }),
      });
      
      const response = await api.get(`/admin/custom-packages?${params}`);
      setPackages(response.data.data);
      if (response.data.page !== undefined) {
        setPagination(prev => ({
          ...prev,
          page: response.data.page,
          pages: response.data.pages,
          total: response.data.total,
        }));
      }
    } catch (error) {
      toast.error('Failed to fetch custom packages');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.patch(`/admin/custom-packages/${id}/approve`);
      toast.success('Custom package approved');
      fetchCustomPackages();
    } catch (error) {
      toast.error('Failed to approve package');
    }
  };

  const handleReject = async (id, reason) => {
    try {
      await api.patch(`/admin/custom-packages/${id}/reject`, { rejectionReason: reason });
      toast.success('Custom package rejected');
      fetchCustomPackages();
    } catch (error) {
      toast.error('Failed to reject package');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <FiClock className="w-4 h-4 text-yellow-500" />;
      case 'reviewing':
        return <FiClock className="w-4 h-4 text-blue-500" />;
      case 'approved':
        return <FiCheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <FiXCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const columns = [
    {
      header: 'Request Details',
      accessor: '_id',
      cell: (row) => (
        <div>
          <div className="flex items-center gap-2">
            {getStatusIcon(row.status)}
            <span className="text-sm font-medium text-gray-900">
              {row.destination}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">ID: {row._id.slice(-6)}</p>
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
      header: 'Destination',
      accessor: 'destination',
      cell: (row) => (
        <div className="flex items-center">
          <FiMapPin className="w-4 h-4 text-gray-400 mr-1" />
          <span className="text-sm capitalize">{row.destination}</span>
        </div>
      ),
    },
    {
      header: 'Activities',
      accessor: 'activities',
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.activities?.slice(0, 2).map((activity, index) => (
            <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
              {activity}
            </span>
          ))}
          {row.activities?.length > 2 && (
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">
              +{row.activities.length - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Duration',
      accessor: 'duration',
      cell: (row) => (
        <div>
          <p className="text-sm">{row.duration?.totalDays} Days</p>
          <p className="text-xs text-gray-500">
            {formatDate(row.duration?.startDate)}
          </p>
        </div>
      ),
    },
    {
      header: 'People',
      accessor: 'numberOfPeople',
      cell: (row) => (
        <p className="text-sm text-gray-900">{row.numberOfPeople}</p>
      ),
    },
    {
      header: 'Price',
      accessor: 'estimatedPrice',
      cell: (row) => (
        <div>
          <p className="text-sm text-gray-900">
            Est: {formatCurrency(row.estimatedPrice)}
          </p>
          {row.finalPrice && (
            <p className="text-xs text-green-600">
              Final: {formatCurrency(row.finalPrice)}
            </p>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Date',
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
            to={`/admin/custom-packages/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          {row.status === 'pending' && (
            <>
              <button
                onClick={() => handleApprove(row._id)}
                className="p-1 text-green-600 hover:bg-green-50 rounded"
                title="Approve"
              >
                <FiCheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  const reason = prompt('Enter rejection reason:');
                  if (reason) handleReject(row._id, reason);
                }}
                className="p-1 text-red-600 hover:bg-red-50 rounded"
                title="Reject"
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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Custom Package Requests</h1>
          <p className="text-gray-600 mt-1">Manage and respond to custom itinerary requests</p>
        </div>
        <Link to="/admin/custom-packages/add" className="btn-primary">
          <FiPlus className="w-4 h-4 mr-2" />
          Add Custom Package
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <p className="text-sm text-gray-600">Pending Requests</p>
          <p className="text-2xl font-bold mt-2">
            {packages.filter(p => p.status === 'pending').length}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Under Review</p>
          <p className="text-2xl font-bold mt-2">
            {packages.filter(p => p.status === 'reviewing').length}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Approved</p>
          <p className="text-2xl font-bold mt-2">
            {packages.filter(p => p.status === 'approved').length}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Total Estimated</p>
          <p className="text-2xl font-bold mt-2 font-mono text-sm">
            {formatCurrency(packages.reduce((sum, p) => sum + (p.estimatedPrice || 0), 0))}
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
              placeholder="Search by customer or destination..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 input-field"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="input-field w-40"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="reviewing">Reviewing</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={filters.destination}
              onChange={(e) => setFilters({ ...filters, destination: e.target.value, page: 1 })}
              className="input-field w-40"
            >
              <option value="">All Destinations</option>
              <option value="skardu">Skardu</option>
              <option value="hunza">Hunza</option>
              <option value="naran">Naran</option>
              <option value="fairy_meadows">Fairy Meadows</option>
            </select>
            <button className="btn-secondary">
              <FiFilter className="w-4 h-4 mr-2" />
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* Custom Packages Table */}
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
    </div>
  );
};

export default CustomPackages;
