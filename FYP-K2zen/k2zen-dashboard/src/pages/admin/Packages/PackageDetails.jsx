import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiEdit,
  FiTrash2,
  FiStar,
  FiMapPin,
  FiCalendar,
  FiUsers,
  FiDollarSign,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiImage,
  FiDownload,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatCurrency, formatDate, getImageUrl } from '../../../utils/formatters';

const PackageDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [packageData, setPackageData] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchPackageDetails();
  }, [id]);

  const fetchPackageDetails = async () => {
    try {
      const [packageRes, bookingsRes] = await Promise.all([
        api.get(`/admin/packages/${id}`),
        api.get(`/admin/packages/${id}/bookings?limit=5`),
      ]);
      setPackageData(packageRes.data.data);
      setRecentBookings(bookingsRes.data.data);
    } catch (error) {
      toast.error('Failed to fetch package details');
      navigate('/admin/packages');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/packages/${id}`);
      toast.success('Package deleted successfully');
      navigate('/admin/packages');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete package');
    }
  };

  const handleToggleStatus = async () => {
    try {
      await api.patch(`/admin/packages/${id}/toggle-status`);
      toast.success(`Package ${packageData.isActive ? 'deactivated' : 'activated'} successfully`);
      fetchPackageDetails();
    } catch (error) {
      toast.error('Failed to update package status');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'itinerary', label: 'Itinerary' },
    { id: 'locations', label: 'Locations' },
    { id: 'inclusions', label: 'Inclusions & Exclusions' },
    { id: 'bookings', label: 'Bookings' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/packages')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{packageData.title}</h1>
            <p className="text-gray-600 mt-1">{packageData.shortDescription}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to={`/admin/packages/edit/${id}`}
            className="btn-secondary"
          >
            <FiEdit className="w-4 h-4 mr-2" />
            Edit
          </Link>
          <button
            onClick={handleToggleStatus}
            className={`btn-${packageData.isActive ? 'warning' : 'success'}`}
          >
            {packageData.isActive ? (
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiDollarSign className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">Price</span>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(packageData.price)}</p>
          {packageData.discountPrice && (
            <p className="text-sm text-green-600 mt-1">
              Discount: {formatCurrency(packageData.discountPrice)}
            </p>
          )}
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiClock className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Duration</span>
          </div>
          <p className="text-2xl font-bold">{packageData.duration} Days</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiUsers className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">Max People</span>
          </div>
          <p className="text-2xl font-bold">{packageData.maxPeople}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FiStar className="w-4 h-4 text-yellow-600" />
            </div>
            <span className="text-sm text-gray-600">Rating</span>
          </div>
          <p className="text-2xl font-bold">
            {packageData.rating || 0}
            <span className="text-sm text-gray-500 ml-1">({packageData.reviewCount || 0} reviews)</span>
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 px-1 text-sm font-medium border-b-2 transition-colors ${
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
            <div>
              <h3 className="text-lg font-semibold mb-3">Description</h3>
              <p className="text-gray-600">{packageData.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Accommodation</h3>
                <p className="text-gray-600 capitalize">
                  {packageData.accommodation?.replace('_', ' ') || 'Not specified'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-3">Transport</h3>
                <p className="text-gray-600 capitalize">
                  {packageData.transport?.replace('_', ' ') || 'Not specified'}
                </p>
                {packageData.carType && (
                  <p className="text-sm text-gray-500 mt-1">
                    Car Type: {packageData.carType}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">Activities</h3>
              <div className="flex flex-wrap gap-2">
                {packageData.activities?.map((activity, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {activity}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">Gallery</h3>
              <div className="grid grid-cols-4 gap-4">
                {packageData.images?.map((image, index) => (
                  <div
                    key={index}
                    className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden"
                  >
                    <img
                      src={getImageUrl(image.url)}
                      alt={`Package ${index + 1}`}
                      className="object-cover w-full h-full"
                    />
                  </div>
                ))}
                {packageData.featuredImage && (
                  <div className="relative">
                    <div className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
                      Featured
                    </div>
                    <img
                      src={getImageUrl(packageData.featuredImage.url)}
                      alt="Featured"
                      className="rounded-lg object-cover w-full h-32"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'itinerary' && (
          <div className="space-y-4">
            {packageData.itinerary?.map((item, index) => (
              <div key={index} className="border-l-4 border-primary-500 pl-4 py-2">
                <h4 className="font-semibold text-gray-900">
                  Day {item.day}: {item.title}
                </h4>
                <p className="text-gray-600 mt-1">{item.description}</p>
                {item.accommodation && (
                  <p className="text-sm text-gray-500 mt-2">
                    Accommodation: {item.accommodation}
                  </p>
                )}
                {item.meals && (
                  <p className="text-sm text-gray-500">
                    Meals: {item.meals.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'locations' && (
          <div className="space-y-4">
            {packageData.locations?.map((location, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FiMapPin className="text-primary-600" />
                  <h4 className="font-semibold text-gray-900">{location.name}</h4>
                </div>
                <p className="text-sm text-gray-600 mb-2">Stay: {location.stay}</p>
                <div className="flex flex-wrap gap-2">
                  {location.activities?.map((activity, i) => (
                    <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {activity}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'inclusions' && (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-3 text-green-600">Inclusions</h3>
              <ul className="space-y-2">
                {packageData.inclusions?.map((item, index) => (
                  <li key={index} className="flex items-center gap-2 text-gray-600">
                    <FiCheckCircle className="text-green-500 w-4 h-4" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3 text-red-600">Exclusions</h3>
              <ul className="space-y-2">
                {packageData.exclusions?.map((item, index) => (
                  <li key={index} className="flex items-center gap-2 text-gray-600">
                    <FiXCircle className="text-red-500 w-4 h-4" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="table-header">Booking ID</th>
                    <th className="table-header">Customer</th>
                    <th className="table-header">Date</th>
                    <th className="table-header">People</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td className="table-cell font-medium">{booking.bookingId}</td>
                      <td className="table-cell">{booking.user?.name}</td>
                      <td className="table-cell">{formatDate(booking.createdAt)}</td>
                      <td className="table-cell">{booking.bookingDetails?.numberOfPeople}</td>
                      <td className="table-cell">{formatCurrency(booking.finalAmount)}</td>
                      <td className="table-cell">
                        <StatusBadge status={booking.bookingStatus} />
                      </td>
                      <td className="table-cell">
                        <StatusBadge status={booking.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-right">
              <Link
                to={`/admin/bookings?package=${id}`}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All Bookings →
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Package"
        message={`Are you sure you want to delete "${packageData?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default PackageDetails;