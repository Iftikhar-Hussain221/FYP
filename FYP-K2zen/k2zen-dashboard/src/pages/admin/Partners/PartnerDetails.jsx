import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiEdit,
  FiTrash2,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCheckCircle,
  FiXCircle,
  FiStar,
  FiBriefcase,
  FiFileText,
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiHome,
  FiTruck,
  FiEye,
  FiClock,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const PartnerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [partner, setPartner] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [cars, setCars] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchPartnerDetails();
  }, [id]);

  const fetchPartnerDetails = async () => {
    try {
      const response = await api.get(`/admin/partners/${id}`);
      const data = response.data.data;
      setPartner(data.partner);
      setHotels(data.hotels || []);
      setCars(data.cars || []);
      setRecentBookings(data.recentBookings || []);
      setPerformance(data.performance || {});
    } catch (error) {
      toast.error('Failed to fetch partner details');
      navigate('/admin/partners');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/partners/${id}`);
      toast.success('Partner deleted successfully');
      navigate('/admin/partners');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete partner');
    }
  };

  const handleVerify = async () => {
    try {
      await api.patch(`/admin/partners/${id}/verify`);
      toast.success('Partner verified successfully');
      fetchPartnerDetails();
    } catch (error) {
      toast.error('Failed to verify partner');
    }
  };

  const handleToggleBlock = async () => {
    try {
      const action = partner.isBlocked ? 'unblock' : 'block';
      const reason = !partner.isBlocked ? prompt('Enter reason for blocking:') : '';
      
      if (!partner.isBlocked && !reason) return;
      
      await api.patch(`/admin/partners/${id}/toggle-status`, { 
        action, 
        reason: reason || undefined 
      });
      
      toast.success(`Partner ${action}ed successfully`);
      fetchPartnerDetails();
    } catch (error) {
      toast.error('Failed to update partner status');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'hotels', label: `Hotels (${hotels.length})` },
    { id: 'cars', label: `Cars (${cars.length})` },
    { id: 'bookings', label: 'Recent Bookings' },
    { id: 'documents', label: 'Documents' },
  ];

  const isHotelPartner = partner?.role === 'hotel_partner';
  const isCarPartner = partner?.role === 'car_partner';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/partners')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{partner.name}</h1>
            <p className="text-gray-600 mt-1 flex items-center gap-2">
              {isHotelPartner ? '🏨 Hotel Partner' : '🚗 Car Partner'}
              {partner.partnerDetails?.companyName && (
                <> • {partner.partnerDetails.companyName}</>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to={`/admin/partners/edit/${id}`}
            className="btn-secondary"
          >
            <FiEdit className="w-4 h-4 mr-2" />
            Edit
          </Link>
          {!partner.partnerDetails?.verified && (
            <button
              onClick={handleVerify}
              className="btn-success"
            >
              <FiCheckCircle className="w-4 h-4 mr-2" />
              Verify
            </button>
          )}
          <button
            onClick={handleToggleBlock}
            className={`btn-${partner.isBlocked ? 'success' : 'warning'}`}
          >
            {partner.isBlocked ? (
              <>
                <FiCheckCircle className="w-4 h-4 mr-2" />
                Unblock
              </>
            ) : (
              <>
                <FiXCircle className="w-4 h-4 mr-2" />
                Block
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
            <FiStar className="text-yellow-500" />
            <span className="text-sm text-gray-600">Status</span>
          </div>
          <div className="space-y-1">
            <StatusBadge status={partner.isActive ? 'active' : 'inactive'} />
            {partner.isBlocked && <StatusBadge status="blocked" />}
            {partner.partnerDetails?.verified && (
              <span className="badge badge-success block mt-1">Verified</span>
            )}
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiCalendar className="text-blue-600" />
            <span className="text-sm text-gray-600">Member Since</span>
          </div>
          <p className="text-lg font-bold">{formatDate(partner.createdAt)}</p>
          <p className="text-xs text-gray-500">
            Last login: {partner.lastLogin ? formatDate(partner.lastLogin) : 'Never'}
          </p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            {isHotelPartner ? (
              <FiHome className="text-green-600" />
            ) : (
              <FiTruck className="text-green-600" />
            )}
            <span className="text-sm text-gray-600">
              {isHotelPartner ? 'Total Hotels' : 'Total Cars'}
            </span>
          </div>
          <p className="text-2xl font-bold">
            {isHotelPartner ? hotels.length : cars.length}
          </p>
          <p className="text-xs text-green-600">
            {isHotelPartner 
              ? `${hotels.filter(h => h.isActive).length} Active`
              : `${cars.filter(c => c.isActive).length} Active`
            }
          </p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiDollarSign className="text-purple-600" />
            <span className="text-sm text-gray-600">Total Revenue</span>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(performance?.totalRevenue || 0)}</p>
          <p className="text-xs text-gray-500">
            {performance?.totalBookings || 0} bookings
          </p>
        </div>
      </div>

      {/* Contact Info Card */}
      <div className="card bg-gradient-to-r from-gray-50 to-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <FiMail className="text-primary-600 w-5 h-5" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <a href={`mailto:${partner.email}`} className="text-sm font-medium hover:text-primary-600">
                {partner.email}
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FiPhone className="text-primary-600 w-5 h-5" />
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="text-sm font-medium">{partner.phone || 'Not provided'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FiMapPin className="text-primary-600 w-5 h-5" />
            <div>
              <p className="text-xs text-gray-500">Address</p>
              <p className="text-sm font-medium">{partner.address || 'Not provided'}</p>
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
            {/* Company Details */}
            <div>
              <h4 className="font-medium mb-3">Company Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Company Name</p>
                  <p className="font-medium">{partner.partnerDetails?.companyName || 'N/A'}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">License Number</p>
                  <p className="font-medium">{partner.partnerDetails?.licenseNumber || 'N/A'}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">GST Number</p>
                  <p className="font-medium">{partner.partnerDetails?.gstNumber || 'N/A'}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Verification Status</p>
                  <StatusBadge status={partner.partnerDetails?.verified ? 'verified' : 'pending'} />
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div>
              <h4 className="font-medium mb-3">Performance Metrics</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{performance?.totalBookings || 0}</p>
                  <p className="text-xs text-gray-600">Total Bookings</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(performance?.totalRevenue || 0)}
                  </p>
                  <p className="text-xs text-gray-600">Total Revenue</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">
                    {performance?.activeHotels || performance?.activeCars || 0}
                  </p>
                  <p className="text-xs text-gray-600">Active Items</p>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">
                    {performance?.verifiedHotels || performance?.verifiedCars || 0}
                  </p>
                  <p className="text-xs text-gray-600">Verified</p>
                </div>
              </div>
            </div>

            {/* Monthly Revenue Chart Placeholder */}
            {performance?.monthlyRevenue && performance.monthlyRevenue.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Monthly Revenue</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="space-y-2">
                    {performance.monthlyRevenue.slice(0, 6).map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">
                          {item._id?.year}-{item._id?.month}
                        </span>
                        <span className="font-medium">{formatCurrency(item.total)}</span>
                        <span className="text-xs text-gray-500">{item.count} bookings</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'hotels' && isHotelPartner && (
          <div className="space-y-4">
            {hotels.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No hotels assigned yet</p>
            ) : (
              hotels.map((hotel) => (
                <Link
                  key={hotel._id}
                  to={`/admin/hotels/${hotel._id}`}
                  className="block p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-lg">{hotel.name}</h4>
                      <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                        <FiMapPin className="w-4 h-4" />
                        {hotel.location?.city}, {hotel.location?.area}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-2">
                        <StatusBadge status={hotel.isActive ? 'active' : 'inactive'} />
                        {hotel.verified && <StatusBadge status="verified" />}
                      </div>
                      <p className="text-sm text-gray-600">
                        {hotel.rooms?.length || 0} Room Types • {hotel.bookingCount || 0} Bookings
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {activeTab === 'cars' && isCarPartner && (
          <div className="space-y-4">
            {cars.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No cars assigned yet</p>
            ) : (
              cars.map((car) => (
                <Link
                  key={car._id}
                  to={`/admin/cars/${car._id}`}
                  className="block p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-lg">
                        {car.make} {car.model} ({car.year})
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {car.registrationNumber} • {car.category}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-2">
                        <StatusBadge status={car.isActive ? 'active' : 'inactive'} />
                        {car.verified && <StatusBadge status="verified" />}
                        {car.availability && <StatusBadge status="available" />}
                      </div>
                      <p className="text-sm text-gray-600">
                        {formatCurrency(car.pricePerDay)}/day • {car.bookingCount || 0} Bookings
                      </p>
                    </div>
                  </div>
                </Link>
              ))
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
                    <th className="table-header">Item</th>
                    <th className="table-header">Customer</th>
                    <th className="table-header">Dates</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td className="table-cell font-medium">{booking.bookingId}</td>
                      <td className="table-cell">
                        {booking.hotel?.name || 
                         `${booking.car?.make} ${booking.car?.model}`}
                      </td>
                      <td className="table-cell">{booking.user?.name}</td>
                      <td className="table-cell">
                        {formatDate(booking.bookingDetails?.startDate)}
                      </td>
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

        {activeTab === 'documents' && (
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-3">Partner Documents</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <FiFileText className="text-blue-600 w-5 h-5" />
                  <div>
                    <p className="text-sm font-medium">License Document</p>
                    <p className="text-xs text-gray-500">
                      {partner.partnerDetails?.licenseNumber || 'Not uploaded'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <FiFileText className="text-green-600 w-5 h-5" />
                  <div>
                    <p className="text-sm font-medium">GST Certificate</p>
                    <p className="text-xs text-gray-500">
                      {partner.partnerDetails?.gstNumber || 'Not uploaded'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Partner"
        message={`Are you sure you want to delete "${partner.name}"? This will also remove all their hotels/cars and cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default PartnerDetails;