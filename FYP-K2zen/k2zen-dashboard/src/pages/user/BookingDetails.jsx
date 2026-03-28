import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiCalendar,
  FiDollarSign,
  FiUser,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiPackage,
  FiHome as FiHotel,
  FiTruck,
  FiMapPin,
  FiPhone,
  FiMail,
  FiDownload,
  FiStar,
} from 'react-icons/fi';
import api from '../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewData, setReviewData] = useState({
    rating: 5,
    title: '',
    comment: '',
  });

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      const response = await api.get(`/user/bookings/${id}`);
      setBooking(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch booking details');
      navigate('/user/bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    try {
      const response = await api.patch(`/user/bookings/${id}/cancel`);
      toast.success('Booking cancelled successfully');
      if (response.data.data.refundAmount > 0) {
        toast.success(`Refund amount: ${formatCurrency(response.data.data.refundAmount)}`);
      }
      fetchBookingDetails();
    } catch (error) {
      toast.error('Failed to cancel booking');
    } finally {
      setShowCancelDialog(false);
    }
  };

  const handleMakePayment = async () => {
    // In a real app, integrate with payment gateway
    try {
      await api.post(`/user/bookings/${id}/payment`, {
        paymentMethod: 'credit_card',
        transactionId: 'TXN' + Date.now(),
      });
      toast.success('Payment successful! Booking confirmed.');
      fetchBookingDetails();
    } catch (error) {
      toast.error('Payment failed');
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewData.comment) {
      toast.error('Please enter a review comment');
      return;
    }

    try {
      await api.post('/user/reviews', {
        ...reviewData,
        bookingType: booking.bookingType,
        itemId: booking.bookingType === 'custom_package' ? booking.customPackage?._id : booking[booking.bookingType]?._id,
        booking: booking._id,
      });
      toast.success('Review submitted successfully');
      setShowReviewModal(false);
      fetchBookingDetails();
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  const getBookingIcon = () => {
    switch (booking?.bookingType) {
      case 'package':
        return <FiPackage className="w-8 h-8 text-blue-600" />;
      case 'hotel':
        return <FiHotel className="w-8 h-8 text-green-600" />;
      case 'car':
        return <FiTruck className="w-8 h-8 text-purple-600" />;
      case 'custom_package':
        return <FiPackage className="w-8 h-8 text-orange-600" />;
      default:
        return <FiCalendar className="w-8 h-8 text-gray-600" />;
    }
  };

  const getItemDetails = () => {
    if (!booking) return null;

    switch (booking.bookingType) {
      case 'package':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">{booking.package?.title}</h3>
            <p className="text-gray-600">{booking.package?.description}</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Duration</p>
                <p className="font-medium">{booking.package?.duration} days</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Max People</p>
                <p className="font-medium">{booking.package?.maxPeople}</p>
              </div>
            </div>
          </div>
        );

      case 'hotel':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">{booking.hotel?.name}</h3>
            <div className="flex items-center gap-2 text-gray-600">
              <FiMapPin className="w-4 h-4" />
              <span>{booking.hotel?.location?.address}</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Room Type</p>
                <p className="font-medium capitalize">{booking.roomType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Rooms</p>
                <p className="font-medium">{booking.numberOfRooms}</p>
              </div>
            </div>
          </div>
        );

      case 'car':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">
              {booking.car?.make} {booking.car?.model} ({booking.car?.year})
            </h3>
            <p className="text-gray-600">Reg: {booking.car?.registrationNumber}</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Category</p>
                <p className="font-medium capitalize">{booking.car?.category}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Transmission</p>
                <p className="font-medium capitalize">{booking.car?.transmission}</p>
              </div>
            </div>
          </div>
        );
      case 'custom_package':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Custom Trip to {booking.customPackage?.destination}</h3>
            <p className="text-gray-600">Tailored adventure based on your preferences.</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Accommodation</p>
                <p className="font-medium capitalize">{booking.customPackage?.accommodation?.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Travelers</p>
                <p className="font-medium">{booking.customPackage?.numberOfPeople} People</p>
              </div>
            </div>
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
            onClick={() => navigate('/user/bookings')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Booking Details</h1>
            <p className="text-gray-600 mt-1">ID: {booking.bookingId}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {booking.bookingStatus === 'pending' && (
            <button
              onClick={() => setShowCancelDialog(true)}
              className="btn-danger"
            >
              <FiXCircle className="w-4 h-4 mr-2" />
              Cancel Booking
            </button>
          )}
          {booking.paymentStatus === 'unpaid' && booking.bookingStatus === 'pending' && (
            <button
              onClick={handleMakePayment}
              className="btn-success"
            >
              <FiDollarSign className="w-4 h-4 mr-2" />
              Pay Now
            </button>
          )}
          {booking.bookingStatus === 'completed' && !booking.isReviewed && (
            <button
              onClick={() => setShowReviewModal(true)}
              className="btn-primary"
            >
              <FiStar className="w-4 h-4 mr-2" />
              Write Review
            </button>
          )}
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <p className="text-sm text-gray-600">Booking Status</p>
          <div className="mt-2">
            <StatusBadge status={booking.bookingStatus} />
          </div>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Payment Status</p>
          <div className="mt-2">
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Booking Date</p>
          <p className="text-lg font-bold mt-2">{formatDate(booking.createdAt)}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-600">Total Amount</p>
          <p className="text-lg font-bold mt-2 text-green-600">
            {formatCurrency(booking.finalAmount)}
          </p>
        </div>
      </div>

      {/* Rejection / Cancellation Reason */}
      {(booking.bookingStatus === 'rejected' || booking.bookingStatus === 'cancelled') && (
        <div className={`p-4 rounded-lg border ${booking.bookingStatus === 'rejected' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-orange-50 border-orange-200 text-orange-800'}`}>
          <h3 className="font-bold flex items-center gap-2 mb-1">
            <FiXCircle className="w-5 h-5" />
            {booking.bookingStatus === 'rejected' ? 'Booking Rejected' : 'Booking Cancelled'}
          </h3>
          <p className="text-sm opacity-90">
            <strong>Reason:</strong> {booking.cancellationReason || 'No reason provided.'}
          </p>
        </div>
      )}

      {/* Next Steps for Cash Payment */}
      {booking.bookingStatus === 'confirmed' && booking.paymentStatus === 'cash_pending' && (
        <div className="p-5 rounded-xl border border-blue-200 bg-blue-50 shadow-sm animate-pulse-subtle">
          <h3 className="text-lg font-bold text-blue-900 flex items-center gap-2 mb-3">
            <FiClock className="w-5 h-5" />
            Next Steps: Coordinate Your Payment
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="text-sm text-blue-800">
                Your booking is <strong>Confirmed</strong>! To finalize your trip, please coordinate the cash payment as per your choice.
              </p>
              <div className="bg-white p-3 rounded-lg border border-blue-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Payment Method</p>
                <p className="font-bold text-gray-900">Physical Cash Payment</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-blue-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Amount to Pay</p>
                <p className="font-bold text-emerald-600 text-lg">{formatCurrency(booking.finalAmount)}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-bold text-blue-900 mb-2 underline decoration-blue-300">How to Pay:</p>
                <ul className="text-sm text-blue-800 space-y-2 list-disc pl-4">
                  <li>Visit our office at <strong>Main Skardu Road, Gilgit-Baltistan</strong></li>
                  <li>Pay to our representative <strong>on arrival</strong> at the destination.</li>
                  <li>Our operations team will contact you at <strong>{booking.contactInfo?.phone}</strong> for details.</li>
                </ul>
              </div>
              <div className="pt-2 border-t border-blue-200">
                <div className="flex items-center gap-2 text-sm text-blue-900 font-semibold mb-1">
                  <FiPhone className="w-4 h-4" /> Support: +92 300 1234567
                </div>
                <div className="flex items-center gap-2 text-sm text-blue-900 font-semibold">
                  <FiMapPin className="w-4 h-4" /> K2Zen Adventure Head Office
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Booking Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Item Details */}
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              {getBookingIcon()}
              <h2 className="text-xl font-semibold capitalize">{booking.bookingType} Details</h2>
            </div>
            {getItemDetails()}
          </div>

          {/* Booking Dates */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Booking Dates</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Start Date</p>
                <p className="font-medium text-lg">{formatDate(booking.bookingDetails?.startDate)}</p>
                <p className="text-sm text-gray-500">
                  {new Date(booking.bookingDetails?.startDate).toLocaleTimeString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">End Date</p>
                <p className="font-medium text-lg">{formatDate(booking.bookingDetails?.endDate)}</p>
                <p className="text-sm text-gray-500">
                  {new Date(booking.bookingDetails?.endDate).toLocaleTimeString()}
                </p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <FiClock className="inline w-4 h-4 mr-1" />
                Total Duration: {booking.bookingDetails?.numberOfDays} days
              </p>
            </div>
          </div>

          {/* Special Requests */}
          {booking.specialRequests && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-2">Special Requests</h3>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                {booking.specialRequests}
              </p>
            </div>
          )}
        </div>

        {/* Right Column - Contact & Payment */}
        <div className="space-y-6">
          {/* Contact Information */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <FiUser className="text-gray-400 w-5 h-5" />
                <span className="font-medium">{booking.contactInfo?.fullName}</span>
              </div>
              <div className="flex items-center gap-3">
                <FiMail className="text-gray-400 w-5 h-5" />
                <a href={`mailto:${booking.contactInfo?.email}`} className="text-primary-600 hover:underline">
                  {booking.contactInfo?.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <FiPhone className="text-gray-400 w-5 h-5" />
                <a href={`tel:${booking.contactInfo?.phone}`} className="text-primary-600 hover:underline">
                  {booking.contactInfo?.phone}
                </a>
              </div>
              {booking.contactInfo?.emergencyContact && (
                <div className="flex items-center gap-3">
                  <FiPhone className="text-gray-400 w-5 h-5" />
                  <span>Emergency: {booking.contactInfo.emergencyContact}</span>
                </div>
              )}
            </div>
          </div>

          {/* Payment Summary */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Payment Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatCurrency(booking.totalAmount)}</span>
              </div>
              {booking.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatCurrency(booking.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Tax</span>
                <span>{formatCurrency(booking.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t font-semibold">
                <span>Total</span>
                <span className="text-lg text-green-600">{formatCurrency(booking.finalAmount)}</span>
              </div>
            </div>

            {booking.paymentDetails && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-500">Transaction ID</p>
                <p className="font-mono text-sm">{booking.paymentDetails.transactionId}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Paid on {formatDateTime(booking.paymentDetails.paymentDate)}
                </p>
              </div>
            )}
          </div>

          {/* Cancellation Info */}
          {booking.bookingStatus === 'cancelled' && (
            <div className="card bg-red-50">
              <h3 className="text-lg font-semibold mb-2 text-red-800">Cancellation Details</h3>
              <p className="text-sm text-red-700 mb-2">
                Cancelled on: {formatDateTime(booking.cancellationDate)}
              </p>
              {booking.cancellationReason && (
                <p className="text-sm text-red-700">
                  Reason: {booking.cancellationReason}
                </p>
              )}
              {booking.refundAmount > 0 && (
                <p className="text-sm text-green-700 mt-2">
                  Refund Amount: {formatCurrency(booking.refundAmount)}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={handleCancelBooking}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? This action may be subject to cancellation fees."
        confirmText="Yes, Cancel"
        cancelText="No, Keep It"
        type="warning"
      />

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Write a Review</h3>

            <div className="space-y-4">
              <div>
                <label className="input-label">Rating</label>
                <div className="flex gap-2 mt-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setReviewData({ ...reviewData, rating })}
                      className="focus:outline-none"
                    >
                      <FiStar
                        className={`w-8 h-8 ${rating <= reviewData.rating
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                          }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="input-label">Review Title</label>
                <input
                  type="text"
                  value={reviewData.title}
                  onChange={(e) => setReviewData({ ...reviewData, title: e.target.value })}
                  className="input-field"
                  placeholder="Summarize your experience"
                />
              </div>

              <div>
                <label className="input-label">Review Comment</label>
                <textarea
                  value={reviewData.comment}
                  onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                  rows={4}
                  className="input-field"
                  placeholder="Share your experience with this booking..."
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitReview}
                  className="btn-primary"
                >
                  Submit Review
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