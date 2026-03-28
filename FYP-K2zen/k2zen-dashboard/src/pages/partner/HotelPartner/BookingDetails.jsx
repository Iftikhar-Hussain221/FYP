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
  FiEdit,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../../../utils/formatters';

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/partner/hotels/bookings/${id}`);
      setBooking(response.data.data.booking);
      setError(null);
    } catch (err) {
      console.error('Fetch booking error:', err);
      const errMessage = err.response?.data?.message || err.message || JSON.stringify(err);
      setError(`Failed to fetch booking details. Error: ${errMessage}. ID: ${id}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!newStatus) return;
    try {
      await api.patch(`/partner/hotels/${booking.hotel._id}/bookings/${id}/status`, {
        status: newStatus
      });
      toast.success('Status updated successfully');
      setShowStatusModal(false);
      fetchBookingDetails();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const getItemDetails = () => {
    if (!booking || !booking.hotel) return null;
    return (
      <div className="p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium mb-2">Hotel Details</h4>
        <p className="text-sm text-gray-600 font-bold">
          {booking.hotel.name}
        </p>
        <p className="text-sm text-gray-600">Location: {booking.hotel.location?.city}</p>
        <p className="text-sm text-gray-600">Room Type: {booking.roomType}</p>
        <p className="text-sm text-gray-600">Rooms: {booking.numberOfRooms}</p>
      </div>
    );
  };

  if (loading) return <Loader fullScreen />;

  if (error) {
    return (
      <div className="p-10 m-10 bg-red-100 border border-red-400 text-red-800 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Error Loading Booking</h2>
        <p className="font-mono">{error}</p>
        <button onClick={() => navigate('/partner/hotel/bookings')} className="btn-secondary mt-6">Go Back</button>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center p-10">
        <p className="text-gray-500 mb-4">No booking found.</p>
        <button onClick={() => navigate('/partner/hotel/bookings')} className="btn-secondary">Go Back</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/partner/hotel/bookings')}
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
            disabled={booking.bookingStatus === 'cancelled' || booking.bookingStatus === 'completed'}
          >
            <FiEdit className="w-4 h-4 mr-2" />
            Update Status
          </button>
        </div>
      </div>

      <div className="p-4 rounded-lg bg-blue-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-medium">Booking Status: {booking.bookingStatus}</p>
            </div>
          </div>
          <StatusBadge status={booking.bookingStatus} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Booking & Item Information</h3>
            {getItemDetails()}
            
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Start Date</p>
                <p className="text-sm font-medium">{formatDate(booking.bookingDetails?.startDate)}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">End Date</p>
                <p className="text-sm font-medium">{formatDate(booking.bookingDetails?.endDate)}</p>
              </div>
            </div>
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
               <div className="flex justify-between pt-3 border-t text-lg font-bold text-emerald-600">
                 <span>Final Total</span>
                 <span>{formatCurrency(booking.finalAmount)}</span>
               </div>
             </div>
          </div>
        </div>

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
             </div>
          </div>
        </div>
      </div>

      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-xl max-w-md w-full p-6">
             <h3 className="text-lg font-semibold mb-4">Update Booking Status</h3>
             <div className="space-y-4">
               <div>
                 <label className="input-label">Select Status</label>
                 <select
                   value={newStatus}
                   onChange={(e) => setNewStatus(e.target.value)}
                   className="input-field"
                 >
                   <option value="">Select status...</option>
                   <option value="confirmed">Confirmed</option>
                   <option value="cancelled">Cancelled</option>
                 </select>
               </div>
               <div className="flex justify-end gap-3 mt-6">
                 <button onClick={() => setShowStatusModal(false)} className="btn-secondary">Cancel</button>
                 <button onClick={handleUpdateStatus} className="btn-primary" disabled={!newStatus}>Update</button>
               </div>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default BookingDetails;
