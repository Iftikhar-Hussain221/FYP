import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiCheckCircle,
  FiXCircle,
  FiDollarSign,
  FiUser,
  FiCalendar,
  FiUsers,
  FiMapPin,
  FiHome,
  FiTruck,
  FiClock,
  FiEdit,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import SetPrice from './SetPrice';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const CustomPackageDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [packageData, setPackageData] = useState(null);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchPackageDetails();
  }, [id]);

  const fetchPackageDetails = async () => {
    try {
      const response = await api.get(`/admin/custom-packages/${id}`);
      setPackageData(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch package details');
      navigate('/admin/custom-packages');
    } finally {
      setLoading(false);
    }
  };

  const [paymentMethod, setPaymentMethod] = useState('online');

  const handleApprove = async () => {
    try {
      await api.patch(`/admin/custom-packages/${id}/approve`, {
        paymentMethod
      });
      toast.success('Package approved successfully');
      setShowApproveDialog(false);
      fetchPackageDetails();
    } catch (error) {
      toast.error('Failed to approve package');
    }
  };

  const handleReject = async () => {
    if (!rejectReason) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      await api.patch(`/admin/custom-packages/${id}/reject`, {
        rejectionReason: rejectReason,
      });
      toast.success('Package rejected');
      setShowRejectDialog(false);
      fetchPackageDetails();
    } catch (error) {
      toast.error('Failed to reject package');
    }
  };
// ... (rest of the component logic)

  // In the JSX part, update the Approve Confirmation Dialog:
// (I will replace the dialog content below)

  const getStatusActions = () => {
    switch (packageData?.status) {
      case 'pending':
        return (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPriceModal(true)}
              className="btn-primary"
            >
              <FiDollarSign className="w-4 h-4 mr-2" />
              Set Price
            </button>
            <button
              onClick={() => setShowApproveDialog(true)}
              className="btn-success"
              disabled={!packageData.finalPrice}
            >
              <FiCheckCircle className="w-4 h-4 mr-2" />
              Approve
            </button>
            <button
              onClick={() => setShowRejectDialog(true)}
              className="btn-danger"
            >
              <FiXCircle className="w-4 h-4 mr-2" />
              Reject
            </button>
          </div>
        );
      case 'reviewing':
        return (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPriceModal(true)}
              className="btn-primary"
            >
              <FiEdit className="w-4 h-4 mr-2" />
              Update Price
            </button>
            <button
              onClick={() => setShowApproveDialog(true)}
              className="btn-success"
              disabled={!packageData.finalPrice}
            >
              <FiCheckCircle className="w-4 h-4 mr-2" />
              Approve
            </button>
            <button
              onClick={() => setShowRejectDialog(true)}
              className="btn-danger"
            >
              <FiXCircle className="w-4 h-4 mr-2" />
              Reject
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/custom-packages')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Custom Package Request
            </h1>
            <p className="text-gray-600 mt-1">ID: {packageData._id}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={packageData.status} />
          {getStatusActions()}
        </div>
      </div>

      {/* Status Banner for Approved/Rejected */}
      {packageData.status === 'approved' && (
        <div className="bg-green-50 p-4 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FiCheckCircle className="w-5 h-5 text-green-600" />
            <div>
              <p className="font-medium text-green-800">Package Approved</p>
              {packageData.booking && (
                <p className="text-sm text-green-600">
                  Booking created: {packageData.booking.bookingId}
                </p>
              )}
            </div>
          </div>
          {packageData.booking && (
            <Link
              to={`/admin/bookings/${packageData.booking._id}`}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              View Booking →
            </Link>
          )}
        </div>
      )}

      {packageData.status === 'rejected' && (
        <div className="bg-red-50 p-4 rounded-lg">
          <div className="flex items-center gap-3">
            <FiXCircle className="w-5 h-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800">Package Rejected</p>
              {packageData.rejectionReason && (
                <p className="text-sm text-red-600 mt-1">
                  Reason: {packageData.rejectionReason}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Trip Specifications */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FiMapPin className="text-primary-600" />
                Trip Specifications
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Destination</p>
                  <p className="font-medium capitalize text-gray-900 flex items-center gap-2">
                    {packageData.destination}
                    {packageData.customLocation && (
                      <span className="text-gray-400 font-normal">({packageData.customLocation})</span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Duration & Dates</p>
                  <p className="font-medium text-gray-900">
                    {packageData.duration?.totalDays} Days 
                    <span className="text-gray-400 font-normal text-xs ml-2">
                      ({formatDate(packageData.duration?.startDate)} - {formatDate(packageData.duration?.endDate)})
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Accommodation</p>
                  <p className="font-medium capitalize text-gray-900 flex items-center gap-2">
                    <FiHome className="text-gray-400" />
                    {packageData.accommodation?.replace('_', ' ')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Transport</p>
                  <p className="font-medium capitalize text-gray-900 flex items-center gap-2">
                    <FiTruck className="text-gray-400" />
                    {packageData.transport?.replace('_', ' ')}
                    {packageData.carType && (
                      <span className="text-primary-600 text-xs px-2 py-0.5 bg-primary-50 rounded ml-2">
                        {packageData.carType}
                      </span>
                    )}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-500 mb-2">Planned Activities</p>
                  <div className="flex flex-wrap gap-2">
                    {packageData.activities?.map((activity, index) => (
                      <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium capitalize">
                        {activity.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Special Requests & Admin Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                <FiEdit className="text-blue-500" />
                Customer Special Requests
              </h3>
              <p className="text-sm text-gray-600 italic bg-blue-50 p-4 rounded-lg">
                {packageData.specialRequests || 'No special requests provided.'}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                <FiDollarSign className="text-green-500" />
                Admin Private Notes
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                {packageData.adminNotes || 'No notes added yet.'}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          {/* Customer Info Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h3 className="text-sm font-bold text-gray-900">Customer Contact</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xl font-bold">
                  {packageData.user?.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{packageData.user?.name}</p>
                  <p className="text-sm text-gray-500">Registered Customer</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <FiClock className="text-gray-400" />
                  <span className="text-gray-600">Email:</span>
                  <span className="text-gray-900 font-medium">{packageData.user?.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <FiUsers className="text-gray-400" />
                  <span className="text-gray-600">Group Size:</span>
                  <span className="text-gray-900 font-bold text-lg">{packageData.numberOfPeople} People</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Pricing Status</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Estimated Price:</span>
                <span className="font-medium text-gray-900">{formatCurrency(packageData.estimatedPrice)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-dashed">
                <span className="text-gray-500 font-medium">Final Price:</span>
                <span className="text-xl font-bold text-green-600">
                  {packageData.finalPrice ? formatCurrency(packageData.finalPrice) : 'Not Set'}
                </span>
              </div>
              {!packageData.finalPrice && packageData.status !== 'rejected' && (
                <button 
                  onClick={() => setShowPriceModal(true)}
                  className="w-full btn-primary py-2 text-sm mt-2"
                >
                  Set Final Quote
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Set Price Modal */}
      <SetPrice
        isOpen={showPriceModal}
        onClose={() => setShowPriceModal(false)}
        customPackage={packageData}
        onSuccess={fetchPackageDetails}
      />

      {/* Approve Confirmation Dialog */}
      {showApproveDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-green-100 rounded-lg text-green-600">
                <FiCheckCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Approve Request</h3>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Final Price to be Charged</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(packageData.finalPrice)}
                </p>
              </div>

              <div>
                <label className="input-label mb-3">Select Payment Method</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setPaymentMethod('online')}
                    className={`flex flex-col items-center justify-center p-4 border-2 rounded-xl transition-all ${
                      paymentMethod === 'online'
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-100 hover:border-gray-200 text-gray-500'
                    }`}
                  >
                    <FiDollarSign className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">Online/Card</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex flex-col items-center justify-center p-4 border-2 rounded-xl transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-gray-100 hover:border-gray-200 text-gray-500'
                    }`}
                  >
                    <FiDollarSign className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">Cash Payment</span>
                  </button>
                </div>
              </div>

              {paymentMethod === 'cash' && (
                <div className="bg-emerald-50 p-4 rounded-lg">
                  <p className="text-xs text-emerald-700 leading-relaxed italic">
                    * Cash payment will automatically confirm the booking and set status to 'Cash Pending'.
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowApproveDialog(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApprove}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold transition-colors"
                >
                  Confirm & Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Dialog */}
      {showRejectDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Reject Package</h3>
            
            <div className="space-y-4">
              <div>
                <label className="input-label">Reason for Rejection *</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={4}
                  className="input-field"
                  placeholder="Please provide a reason for rejection..."
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowRejectDialog(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  className="btn-danger"
                  disabled={!rejectReason}
                >
                  Reject Package
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomPackageDetails;