import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiEdit,
  FiTrash2,
  FiMapPin,
  FiStar,
  FiPhone,
  FiMail,
  FiGlobe,
  FiUsers,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiDollarSign,
  FiHome,
  FiEye,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatCurrency, formatDate, getImageUrl } from '../../../utils/formatters';

const HotelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [hotel, setHotel] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchHotelDetails();
  }, [id]);

  const fetchHotelDetails = async () => {
    try {
      const response = await api.get(`/admin/hotels/${id}`);
      setHotel(response.data.data.hotel);
      setRecentBookings(response.data.data.recentBookings || []);
    } catch (error) {
      toast.error('Failed to fetch hotel details');
      navigate('/admin/hotels');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/hotels/${id}`);
      toast.success('Hotel deleted successfully');
      navigate('/admin/hotels');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete hotel');
    }
  };

  const handleVerify = async () => {
    try {
      await api.patch(`/admin/hotels/${id}/verify`);
      toast.success('Hotel verified successfully');
      fetchHotelDetails();
    } catch (error) {
      toast.error('Failed to verify hotel');
    }
  };

  const handleToggleStatus = async () => {
    try {
      await api.patch(`/admin/hotels/${id}/toggle-status`);
      toast.success(`Hotel ${hotel.isActive ? 'deactivated' : 'activated'} successfully`);
      fetchHotelDetails();
    } catch (error) {
      toast.error('Failed to update hotel status');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'rooms', label: 'Rooms' },
    { id: 'location', label: 'Location' },
    { id: 'policies', label: 'Policies' },
    { id: 'bookings', label: 'Recent Bookings' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/hotels')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{hotel.name}</h1>
            <p className="text-gray-600 mt-1 flex items-center gap-2">
              <FiMapPin className="w-4 h-4" />
              {hotel.location?.city}, {hotel.location?.area}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to={`/admin/hotels/edit/${id}`}
            className="btn-secondary"
          >
            <FiEdit className="w-4 h-4 mr-2" />
            Edit
          </Link>
          {!hotel.verified && (
            <button
              onClick={handleVerify}
              className="btn-success"
            >
              <FiCheckCircle className="w-4 h-4 mr-2" />
              Verify
            </button>
          )}
          <button
            onClick={handleToggleStatus}
            className={`btn-${hotel.isActive ? 'warning' : 'success'}`}
          >
            {hotel.isActive ? (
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

      {/* Partner Info */}
      <div className="card bg-gradient-to-r from-primary-50 to-primary-100">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-primary-200 flex items-center justify-center">
            <FiUsers className="w-6 h-6 text-primary-700" />
          </div>
          <div>
            <p className="text-sm text-primary-700">Partner Information</p>
            <p className="font-semibold text-primary-900">{hotel.partner?.name}</p>
            <p className="text-sm text-primary-700">{hotel.partner?.email}</p>
          </div>
          <div className="ml-auto">
            <StatusBadge status={hotel.verified ? 'verified' : 'pending'} />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiHome className="text-primary-600" />
            <span className="text-sm text-gray-600">Total Rooms</span>
          </div>
          <p className="text-2xl font-bold">
            {hotel.rooms?.reduce((sum, r) => sum + r.totalRooms, 0)}
          </p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiStar className="text-yellow-500" />
            <span className="text-sm text-gray-600">Star Rating</span>
          </div>
          <p className="text-2xl font-bold">{hotel.starRating} ★</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiClock className="text-green-600" />
            <span className="text-sm text-gray-600">Check-in</span>
          </div>
          <p className="text-2xl font-bold">{hotel.policies?.checkIn}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiClock className="text-orange-600" />
            <span className="text-sm text-gray-600">Check-out</span>
          </div>
          <p className="text-2xl font-bold">{hotel.policies?.checkOut}</p>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Gallery</h3>
        <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
          {hotel.featuredImage && (
            <div
              className="relative cursor-pointer"
              onClick={() => setSelectedImage(getImageUrl(hotel.featuredImage.url))}
            >
              <img
                src={getImageUrl(hotel.featuredImage.url)}
                alt="Featured"
                className="w-full h-24 object-cover rounded-lg border-2 border-primary-500"
              />
              <span className="absolute top-1 left-1 bg-primary-600 text-white text-xs px-2 py-1 rounded">
                Featured
              </span>
            </div>
          )}
          {hotel.images?.map((image, index) => (
            <img
              key={index}
              src={getImageUrl(image.url)}
              alt={`Hotel ${index + 1}`}
              className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-75 transition-opacity"
              onClick={() => setSelectedImage(getImageUrl(image.url))}
            />
          ))}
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
              <h4 className="font-medium mb-2">Description</h4>
              <p className="text-gray-600">{hotel.description}</p>
            </div>

            <div>
              <h4 className="font-medium mb-2">Contact Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {hotel.contactInfo?.phone && (
                  <div className="flex items-center gap-2">
                    <FiPhone className="text-gray-400" />
                    <span>{hotel.contactInfo.phone}</span>
                  </div>
                )}
                {hotel.contactInfo?.email && (
                  <div className="flex items-center gap-2">
                    <FiMail className="text-gray-400" />
                    <span>{hotel.contactInfo.email}</span>
                  </div>
                )}
                {hotel.contactInfo?.website && (
                  <div className="flex items-center gap-2">
                    <FiGlobe className="text-gray-400" />
                    <a
                      href={hotel.contactInfo.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline"
                    >
                      Website
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Amenities</h4>
              <div className="flex flex-wrap gap-2">
                {hotel.amenities?.map((amenity, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rooms' && (
          <div className="space-y-4">
            {hotel.rooms?.map((room, index) => (
              <div key={room._id || index} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-lg">{room.name}</h4>
                    <p className="text-sm text-gray-600 capitalize">{room.type} Room</p>
                  </div>
                  <p className="text-lg font-bold text-primary-600">
                    {formatCurrency(room.pricePerNight)}<span className="text-sm text-gray-500">/night</span>
                  </p>
                </div>

                <p className="text-gray-600 mt-2">{room.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div>
                    <p className="text-sm text-gray-500">Capacity</p>
                    <p className="font-medium">{room.capacity} persons</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Bed Type</p>
                    <p className="font-medium">{room.bedType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Rooms</p>
                    <p className="font-medium">{room.totalRooms}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Available</p>
                    <p className="font-medium">{room.availableRooms}</p>
                  </div>
                </div>

                {room.amenities?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-500 mb-1">Room Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {room.amenities.map((amenity, i) => (
                        <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'location' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">City</p>
                <p className="font-medium">{hotel.location?.city}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Area</p>
                <p className="font-medium">{hotel.location?.area || 'N/A'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium">{hotel.location?.address || 'N/A'}</p>
              </div>
            </div>

            {/* Map placeholder */}
            <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">Map view would be displayed here</p>
            </div>
          </div>
        )}

        {activeTab === 'policies' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Check-in Time</p>
                <p className="font-medium">{hotel.policies?.checkIn}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Check-out Time</p>
                <p className="font-medium">{hotel.policies?.checkOut}</p>
              </div>
            </div>

            {hotel.policies?.cancellationPolicy && (
              <div>
                <p className="text-sm text-gray-500">Cancellation Policy</p>
                <p className="text-gray-700">{hotel.policies.cancellationPolicy}</p>
              </div>
            )}

            {hotel.policies?.childPolicy && (
              <div>
                <p className="text-sm text-gray-500">Child Policy</p>
                <p className="text-gray-700">{hotel.policies.childPolicy}</p>
              </div>
            )}

            {hotel.policies?.petPolicy && (
              <div>
                <p className="text-sm text-gray-500">Pet Policy</p>
                <p className="text-gray-700">{hotel.policies.petPolicy}</p>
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
                    <th className="table-header">Customer</th>
                    <th className="table-header">Check-in</th>
                    <th className="table-header">Check-out</th>
                    <th className="table-header">Room</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td className="table-cell font-medium">{booking.bookingId}</td>
                      <td className="table-cell">{booking.user?.name}</td>
                      <td className="table-cell">{formatDate(booking.bookingDetails?.startDate)}</td>
                      <td className="table-cell">{formatDate(booking.bookingDetails?.endDate)}</td>
                      <td className="table-cell">{booking.roomType}</td>
                      <td className="table-cell">{formatCurrency(booking.finalAmount)}</td>
                      <td className="table-cell">
                        <StatusBadge status={booking.bookingStatus} />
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
              <p className="text-center text-gray-500 py-4">No recent bookings</p>
            )}
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Preview"
            className="max-w-full max-h-full rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Hotel"
        message={`Are you sure you want to delete "${hotel.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default HotelDetails;