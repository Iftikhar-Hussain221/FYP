import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiEdit,
  FiTrash2,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCalendar,
  FiDollarSign,
  FiStar,
  FiClock,
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiUserCheck,
  FiUserX,
  FiShoppingBag,
  FiMessageSquare,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatCurrency, formatDate, formatDateTime } from '../../../utils/formatters';

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [stats, setStats] = useState({});
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const fetchUserDetails = async () => {
    try {
      const response = await api.get(`/admin/users/${id}`);
      const data = response.data.data;
      setUser(data.user);
      setRecentBookings(data.recentBookings || []);
      setRecentReviews(data.recentReviews || []);
      setStats(data.stats || {});
    } catch (error) {
      toast.error('Failed to fetch user details');
      navigate('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted successfully');
      navigate('/admin/users');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleToggleBlock = async () => {
    try {
      const reason = !user.isBlocked ? prompt('Enter reason for blocking:') : '';
      if (!user.isBlocked && !reason) return;
      
      await api.patch(`/admin/users/${id}/toggle-block`, { reason });
      toast.success(`User ${user.isBlocked ? 'unblocked' : 'blocked'} successfully`);
      fetchUserDetails();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleToggleActive = async () => {
    try {
      await api.patch(`/admin/users/${id}/toggle-active`);
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'} successfully`);
      fetchUserDetails();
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

  if (loading) {
    return <Loader fullScreen />;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'bookings', label: `Bookings (${recentBookings.length})` },
    { id: 'reviews', label: `Reviews (${recentReviews.length})` },
    { id: 'activity', label: 'Activity Log' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/users')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-2xl">
              {getUserInitials(user.name)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-600 mt-1">{user.email}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to={`/admin/users/edit/${id}`}
            className="btn-secondary"
          >
            <FiEdit className="w-4 h-4 mr-2" />
            Edit
          </Link>
          {!user.isBlocked ? (
            <button
              onClick={handleToggleBlock}
              className="btn-warning"
            >
              <FiUserX className="w-4 h-4 mr-2" />
              Block
            </button>
          ) : (
            <button
              onClick={handleToggleBlock}
              className="btn-success"
            >
              <FiUserCheck className="w-4 h-4 mr-2" />
              Unblock
            </button>
          )}
          <button
            onClick={handleToggleActive}
            className={`btn-${user.isActive ? 'warning' : 'success'}`}
          >
            {user.isActive ? (
              <>
                <FiXCircle className="w-4 h-4 mr-2" />
                Deactivate
              </>
            ) : (
              <>
                <FiCheckCircle className="w-4 h-4 mr-2" />
                Activate
              </>
            )}
          </button>
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="btn-danger"
          >
            <FiTrash2 className="w-4 h-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiUserCheck className="text-blue-600" />
            <span className="text-sm text-gray-600">Account Status</span>
          </div>
          <div className="space-y-1">
            <StatusBadge status={user.isActive ? 'active' : 'inactive'} />
            {user.isBlocked && <StatusBadge status="blocked" />}
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiCalendar className="text-green-600" />
            <span className="text-sm text-gray-600">Member Since</span>
          </div>
          <p className="text-lg font-bold">{formatDate(user.createdAt)}</p>
          <p className="text-xs text-gray-500">
            Last login: {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
          </p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiShoppingBag className="text-purple-600" />
            <span className="text-sm text-gray-600">Total Bookings</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalBookings || 0}</p>
          <p className="text-xs text-green-600">
            {stats.completedBookings || 0} completed
          </p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiDollarSign className="text-yellow-600" />
            <span className="text-sm text-gray-600">Total Spent</span>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(stats.totalSpent || 0)}</p>
        </div>
      </div>

      {/* Contact Info Card */}
      <div className="card bg-gradient-to-r from-gray-50 to-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <FiMail className="text-primary-600 w-5 h-5" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <a href={`mailto:${user.email}`} className="text-sm font-medium hover:text-primary-600">
                {user.email}
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FiPhone className="text-primary-600 w-5 h-5" />
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="text-sm font-medium">{user.phone || 'Not provided'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FiMapPin className="text-primary-600 w-5 h-5" />
            <div>
              <p className="text-xs text-gray-500">Address</p>
              <p className="text-sm font-medium">
                {[user.address, user.city, user.country].filter(Boolean).join(', ') || 'Not provided'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="card">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* User Details */}
            <div>
              <h4 className="font-medium mb-3">User Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Role</p>
                  <p className="font-medium capitalize">{user.role}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Account Created</p>
                  <p className="font-medium">{formatDateTime(user.createdAt)}</p>
                </div>
                {user.lastLogin && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">Last Login</p>
                    <p className="font-medium">{formatDateTime(user.lastLogin)}</p>
                  </div>
                )}
                {user.isBlocked && user.blockedReason && (
                  <div className="p-4 bg-red-50 rounded-lg">
                    <p className="text-sm text-red-600 mb-1">Block Reason</p>
                    <p className="font-medium text-red-700">{user.blockedReason}</p>
                    {user.blockedAt && (
                      <p className="text-xs text-red-500 mt-1">
                        Blocked on: {formatDateTime(user.blockedAt)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Booking Statistics */}
            <div>
              <h4 className="font-medium mb-3">Booking Statistics</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{stats.totalBookings || 0}</p>
                  <p className="text-xs text-gray-600">Total</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{stats.completedBookings || 0}</p>
                  <p className="text-xs text-gray-600">Completed</p>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">{stats.pendingBookings || 0}</p>
                  <p className="text-xs text-gray-600">Pending</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">{stats.cancelledBookings || 0}</p>
                  <p className="text-xs text-gray-600">Cancelled</p>
                </div>
              </div>
            </div>

            {/* Monthly Activity Chart Placeholder */}
            {stats.monthlyActivity && stats.monthlyActivity.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Monthly Activity</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="space-y-2">
                    {stats.monthlyActivity.slice(0, 6).map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">
                          {item._id?.year}-{item._id?.month?.toString().padStart(2, '0')}
                        </span>
                        <span className="font-medium">{formatCurrency(item.spent || 0)}</span>
                        <span className="text-xs text-gray-500">{item.bookings || 0} bookings</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="table-header">Booking ID</th>
                    <th className="table-header">Type</th>
                    <th className="table-header">Item</th>
                    <th className="table-header">Dates</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Payment</th>
                    <th className="table-header">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td className="table-cell font-medium">{booking.bookingId}</td>
                      <td className="table-cell">
                        <StatusBadge status={booking.bookingType} />
                      </td>
                      <td className="table-cell">
                        {booking.package?.title || 
                         booking.hotel?.name || 
                         `${booking.car?.make} ${booking.car?.model}` ||
                         'Custom Package'}
                      </td>
                      <td className="table-cell">
                        {formatDate(booking.bookingDetails?.startDate)}
                      </td>
                      <td className="table-cell">{formatCurrency(booking.finalAmount)}</td>
                      <td className="table-cell">
                        <StatusBadge status={booking.bookingStatus} />
                      </td>
                      <td className="table-cell">
                        <StatusBadge status={booking.paymentStatus} />
                      </td>
                      <td className="table-cell">
                        <Link
                          to={`/admin/bookings/${booking._id}`}
                          className="text-primary-600 hover:text-primary-800"
                        >
                          <FiEye className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {recentBookings.length === 0 && (
              <p className="text-center text-gray-500 py-4">No bookings found</p>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {recentReviews.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No reviews found</p>
            ) : (
              recentReviews.map((review) => (
                <div key={review._id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <FiStar
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <StatusBadge status={review.status} />
                    </div>
                    <span className="text-xs text-gray-500">{formatDate(review.createdAt)}</span>
                  </div>
                  <p className="text-sm font-medium mb-1">{review.title}</p>
                  <p className="text-sm text-gray-600">{review.comment}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    On: {review.itemId?.title || review.itemId?.name || 'Item'}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-green-500" />
                <div>
                  <p className="text-sm font-medium">Account Created</p>
                  <p className="text-xs text-gray-500">{formatDateTime(user.createdAt)}</p>
                </div>
              </div>
              {user.lastLogin && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 mt-2 rounded-full bg-blue-500" />
                  <div>
                    <p className="text-sm font-medium">Last Login</p>
                    <p className="text-xs text-gray-500">{formatDateTime(user.lastLogin)}</p>
                  </div>
                </div>
              )}
              {user.isBlocked && user.blockedAt && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 mt-2 rounded-full bg-red-500" />
                  <div>
                    <p className="text-sm font-medium">Account Blocked</p>
                    <p className="text-xs text-gray-500">{formatDateTime(user.blockedAt)}</p>
                    {user.blockedReason && (
                      <p className="text-sm text-red-600 mt-1">Reason: {user.blockedReason}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete "${user.name}"? This will remove all their data and cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default UserDetails;