import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEye,
  FiTrash2,
  FiSearch,
  FiFilter,
  FiDownload,
  FiStar,
  FiUser,
  FiCalendar,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiMessageSquare,
  FiThumbsUp,
} from 'react-icons/fi';
import Table from '../../../components/common/Table';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../../../utils/formatters';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    rating: '',
    sortBy: '-createdAt',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [stats, setStats] = useState({
    totalReviews: 0,
    averageRating: 0,
  });

  useEffect(() => {
    fetchReviews();
    fetchStats();
  }, [filters, pagination.page]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.type && { type: filters.type }),
        ...(filters.rating && { rating: filters.rating }),
        ...(filters.sortBy && { sortBy: filters.sortBy }),
      });
      
      const response = await api.get(`/admin/reviews?${params}`);
      setReviews(response.data.data);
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
      toast.error('Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/reviews/stats');
      const data = response.data.data;
      setStats({
        totalReviews: data.overview?.totalReviews || 0,
        averageRating: data.overview?.avgRating || 0,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedReview) return;
    
    try {
      await api.delete(`/admin/reviews/${selectedReview._id}`);
      toast.success('Review deleted successfully');
      fetchReviews();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete review');
    } finally {
      setShowDeleteDialog(false);
      setSelectedReview(null);
    }
  };

  const getItemName = (review) => {
    if (!review.itemId) return 'Unknown Item';
    
    switch (review.reviewType) {
      case 'package':
        return review.itemId.title;
      case 'hotel':
        return review.itemId.name;
      case 'car':
        return `${review.itemId.make} ${review.itemId.model}`;
      default:
        return 'Item';
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <FiStar
            key={i}
            className={`w-4 h-4 ${
              i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const columns = [
    {
      header: 'Review',
      accessor: 'comment',
      cell: (row) => (
        <div className="max-w-xs">
          <div className="flex items-center gap-2 mb-1">
            {renderStars(row.rating)}
            <span className="text-xs text-gray-500">{row.rating}.0</span>
          </div>
          <p className="text-sm font-medium text-gray-900 truncate">{row.title || 'Untitled'}</p>
          <p className="text-xs text-gray-600 truncate">{row.comment}</p>
        </div>
      ),
    },
    {
      header: 'User',
      accessor: 'user',
      cell: (row) => (
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
            <FiUser className="w-4 h-4 text-primary-600" />
          </div>
          <div className="ml-2">
            <p className="text-sm font-medium text-gray-900">{row.user?.name}</p>
            <p className="text-xs text-gray-500">{row.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Item',
      accessor: 'reviewType',
      cell: (row) => (
        <div>
          <StatusBadge status={row.reviewType} />
          <p className="text-xs text-gray-600 mt-1 truncate max-w-[150px]">
            {getItemName(row)}
          </p>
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
      header: 'Helpful',
      accessor: 'helpful',
      cell: (row) => (
        <div className="flex items-center gap-1">
          <FiThumbsUp className="w-4 h-4 text-gray-400" />
          <span className="text-sm">{row.helpful || 0}</span>
        </div>
      ),
    },
    {
      header: 'Actions',
      accessor: '_id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/reviews/${row._id}`}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <FiEye className="w-4 h-4" />
          </Link>
          <button
            onClick={() => {
              setSelectedReview(row);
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
          <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
          <p className="text-gray-600 mt-1">Manage customer reviews and ratings</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiMessageSquare className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">Total Reviews</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalReviews}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiStar className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">Avg. Rating</span>
          </div>
          <p className="text-2xl font-bold">{stats.averageRating.toFixed(1)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by user, comment, or item..."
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
              <option value="package">Package</option>
              <option value="hotel">Hotel</option>
              <option value="car">Car</option>
            </select>
            <select
              value={filters.rating}
              onChange={(e) => setFilters({ ...filters, rating: e.target.value, page: 1 })}
              className="input-field w-32"
            >
              <option value="">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              className="input-field w-40"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="-rating">Highest Rating</option>
              <option value="rating">Lowest Rating</option>
              <option value="-helpful">Most Helpful</option>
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

      {/* Reviews Table */}
      <div className="card">
        <Table
          columns={columns}
          data={reviews}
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
        title="Delete Review"
        message={`Are you sure you want to delete this review? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Reviews;
