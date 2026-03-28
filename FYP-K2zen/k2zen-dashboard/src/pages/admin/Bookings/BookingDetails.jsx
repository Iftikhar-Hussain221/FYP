import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiUser,
  FiCalendar,
  FiDollarSign,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCreditCard,
  FiEdit,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import UpdateStatus from './UpdateStatus';
import { formatCurrency, formatDate, formatDateTime } from '../../../utils/formatters';

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({
    paymentStatus: '',
    transactionId: '',
    paymentMethod: '',
  });

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/bookings/${id}`);
      setBooking(response.data.data.booking);
    } catch (error) {
      console.error('Fetch booking error:', error);
      toast.error('Failed to fetch booking details');
      navigate('/admin/bookings');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentUpdate = async () => {
    try {
      await api.patch(`/admin/bookings/${id}/payment`, paymentData);
      toast.success('Payment status updated');
      setShowPaymentModal(false);
      fetchBookingDetails();
    } catch (error) {
      toast.error('Failed to update payment status');
    }
  };

  const getItemDetails = () => {
    if (!booking) return null;

    const noDataMsg = (type) => (
      <div className="p-4 bg-red-50 text-red-600 rounded-lg">
        {type} data is missing or has been deleted.
      </div>
    );

    switch (booking.bookingType) {
      case 'package':
        if (!booking.package) return noDataMsg('Package');
        return (
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Package Details</h4>
            <p className="text-sm text-gray-600 font-bold">{booking.package.title}</p>
            <p className="text-sm text-gray-600">Duration: {booking.package.duration} days</p>
            <p className="text-sm text-gray-600">Price: {formatCurrency(booking.package.price)}</p>
          </div>
        );
      case 'hotel':
        if (!booking.hotel) return noDataMsg('Hotel');
        return (
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Hotel Details</h4>
            <p className="text-sm text-gray-600 font-bold">{booking.hotel.name}</p>
            <p className="text-sm text-gray-600">Room Type: {booking.roomType}</p>
            <p className="text-sm text-gray-600">Rooms: {booking.numberOfRooms}</p>
          </div>
        );
      case 'car':
        if (!booking.car) return noDataMsg('Car');
        return (
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Car Details</h4>
            <p className="text-sm text-gray-600 font-bold">
              {booking.car.make} {booking.car.model}
            </p>
            <p className="text-sm text-gray-600">Reg No: {booking.car.registrationNumber}</p>
          </div>
        );
      case 'custom_package':
        if (!booking.customPackage) return noDataMsg('Custom Package');
        return (
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Custom Package Details</h4>
            <p className="text-sm text-gray-600">Destination: {booking.customPackage.destination}</p>
            <p className="text-sm text-gray-600">People: {booking.customPackage.numberOfPeople}</p>
            <p className="text-sm text-gray-600">Notes: {booking.customPackage.requirements}</p>
          </div>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center p-10">
        <p className="text-gray-500 mb-4">No booking found.</p>
        <button onClick={() => navigate('/admin/bookings')} className="btn-secondary">Go Back</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/bookings')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Booking {booking.bookingId}
            </h1>
            <p className="text-gray-600 mt-1">
              Created on {formatDateTime(booking.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowStatusModal(true)}
            className="btn-primary"
          >
            <FiEdit className="w-4 h-4 mr-2" />
            Update Status
          </button>
          <button
            onClick={() => setShowPaymentModal(true)}
            className="btn-secondary"
          >
            <FiCreditCard className="w-4 h-4 mr-2" />
            Update Payment
          </button>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`p-4 rounded-lg ${
        booking.bookingStatus === 'cancelled' ? 'bg-red-50' :
        booking.bookingStatus === 'completed' ? 'bg-green-50' :
        booking.bookingStatus === 'pending' ? 'bg-yellow-50' :
        'bg-blue-50'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {booking.bookingStatus === 'cancelled' && <FiXCircle className="w-5 h-5 text-red-600" />}
            {booking.bookingStatus === 'completed' && <FiCheckCircle className="w-5 h-5 text-green-600" />}
            {booking.bookingStatus === 'pending' && <FiClock className="w-5 h-5 text-yellow-600" />}
            {booking.bookingStatus === 'confirmed' && <FiCheckCircle className="w-5 h-5 text-blue-600" />}
            {booking.bookingStatus === 'approved' && <FiCheckCircle className="w-5 h-5 text-purple-600" />}
            <div>
              <p className="font-medium">Booking Status: {booking.bookingStatus}</p>
              {booking.cancellationReason && (
                <p className="text-sm text-red-600 mt-1">
                  Reason: {booking.cancellationReason}
                </p>
              )}
            </div>
          </div>
          <StatusBadge status={booking.bookingStatus} />
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Booking & Item Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Booking & Item Information</h3>
            {getItemDetails()}
            
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Start Date</p>
                <p className="text-sm font-medium">{formatDate(booking.bookingDetails?.startDate)}</p>
                <p className="text-[10px] text-gray-400">{new Date(booking.bookingDetails?.startDate).toLocaleTimeString()}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">End Date</p>
                <p className="text-sm font-medium">{formatDate(booking.bookingDetails?.endDate)}</p>
                <p className="text-[10px] text-gray-400">{new Date(booking.bookingDetails?.endDate).toLocaleTimeString()}</p>
              </div>
            </div>

            {booking.specialRequests && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <p className="text-xs text-blue-800 font-bold uppercase mb-1">Special Requests</p>
                <p className="text-sm text-blue-900">{booking.specialRequests}</p>
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Payment Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Base Amount</span>
                <span>{formatCurrency(booking.totalAmount)}</span>
              </div>
              {booking.discount > 0 && (
                <div className="flex justify-between text-sm text-green-600 font-medium">
                  <span>Discount</span>
                  <span>-{formatCurrency(booking.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax</span>
                <span>{formatCurrency(booking.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t text-lg font-bold text-emerald-600">
                <span>Final Total</span>
                <span>{formatCurrency(booking.finalAmount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Customer Info */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Customer Details</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-100 rounded-full">
                  <FiUser className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Full Name</p>
                  <p className="text-sm font-medium">{booking.contactInfo?.fullName || booking.user?.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-100 rounded-full">
                  <FiMail className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Email Address</p>
                  <p className="text-sm font-medium text-blue-600 hover:underline">
                    <a href={`mailto:${booking.contactInfo?.email || booking.user?.email}`}>
                      {booking.contactInfo?.email || booking.user?.email}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-100 rounded-full">
                  <FiPhone className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Phone Number</p>
                  <p className="text-sm font-medium">{booking.contactInfo?.phone || booking.user?.phone}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Payment Method:</span>
                  <span className="font-bold uppercase text-gray-900">{booking.paymentMethod?.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between items-center text-xs mt-2">
                  <span className="text-gray-500">Payment Status:</span>
                  <StatusBadge status={booking.paymentStatus} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Update Status Modal */}
      <UpdateStatus
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        booking={booking}
        onSuccess={fetchBookingDetails}
      />

      {/* Payment Update Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Update Payment Status</h3>
            
            <div className="space-y-4">
              <div>
                <label className="input-label">Current Payment Status</label>
                <StatusBadge status={booking.paymentStatus} />
              </div>

              <div>
                <label className="input-label">Payment Status *</label>
                <select
                  value={paymentData.paymentStatus}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentStatus: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select status</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="cash_pending">Cash Pending</option>
                  <option value="cash_received">Cash Received</option>
                  <option value="partially_paid">Partially Paid</option>
                  <option value="refunded">Refunded</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div>
                <label className="input-label">Transaction ID</label>
                <input
                  type="text"
                  value={paymentData.transactionId}
                  onChange={(e) => setPaymentData({ ...paymentData, transactionId: e.target.value })}
                  className="input-field"
                  placeholder="Enter transaction ID"
                />
              </div>

              <div>
                <label className="input-label">Payment Method</label>
                <select
                  value={paymentData.paymentMethod}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select method</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                  <option value="online">Online</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePaymentUpdate}
                  className="btn-primary"
                  disabled={!paymentData.paymentStatus}
                >
                  Update Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingDetails;