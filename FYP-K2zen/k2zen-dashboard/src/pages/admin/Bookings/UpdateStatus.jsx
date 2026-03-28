import React, { useState } from 'react';
import { FiClock, FiCheckCircle, FiXCircle, FiAlertCircle } from 'react-icons/fi';
import Modal from '../../../components/common/Modal';
import StatusBadge from '../../../components/common/StatusBadge';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const UpdateStatus = ({ isOpen, onClose, booking, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [statusData, setStatusData] = useState({
    status: '',
    reason: '',
    notifyCustomer: true,
  });

  const statusOptions = [
    { value: 'confirmed', label: 'Confirm Booking', icon: FiCheckCircle, color: 'green' },
    { value: 'approved', label: 'Approve Booking', icon: FiCheckCircle, color: 'emerald' },
    { value: 'rejected', label: 'Reject Booking', icon: FiXCircle, color: 'red' },
    { value: 'cancelled', label: 'Cancel Booking', icon: FiXCircle, color: 'orange' },
    { value: 'completed', label: 'Mark Completed', icon: FiCheckCircle, color: 'blue' },
    { value: 'refunded', label: 'Process Refund', icon: FiAlertCircle, color: 'purple' },
  ];

  // Filter available statuses based on current status
  const getAvailableStatuses = () => {
    const transitions = {
      pending: ['confirmed', 'approved', 'rejected', 'cancelled'],
      confirmed: ['approved', 'rejected', 'cancelled', 'completed'],
      approved: ['cancelled', 'completed', 'refunded'],
      rejected: ['pending'],
      cancelled: ['pending', 'refunded'],
      completed: [],
      refunded: [],
    };

    return statusOptions.filter(opt => 
      transitions[booking?.bookingStatus]?.includes(opt.value)
    );
  };

  const handleSubmit = async () => {
    if (!statusData.status) {
      toast.error('Please select a status');
      return;
    }

    setLoading(true);
    try {
      await api.patch(`/admin/bookings/${booking._id}/status`, {
        status: statusData.status,
        reason: statusData.reason,
        notifyCustomer: statusData.notifyCustomer,
      });
      
      toast.success(`Booking ${statusData.status} successfully`);
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const availableStatuses = getAvailableStatuses();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Booking Status"
      size="md"
    >
      <div className="space-y-6">
        {/* Current Status */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600 mb-2">Current Status</p>
          <StatusBadge status={booking?.bookingStatus} />
        </div>

        {/* Status Selection */}
        <div>
          <label className="input-label">Select New Status *</label>
          <div className="grid grid-cols-1 gap-3 mt-2">
            {availableStatuses.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setStatusData({ ...statusData, status: option.value })}
                className={`flex items-center justify-between p-4 border-2 rounded-lg transition-all ${
                  statusData.status === option.value
                    ? `border-${option.color}-500 bg-${option.color}-50`
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <option.icon className={`w-5 h-5 text-${option.color}-600`} />
                  <span className="font-medium">{option.label}</span>
                </div>
                {statusData.status === option.value && (
                  <FiCheckCircle className="w-5 h-5 text-green-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Reason Input (for cancellations/rejections) */}
        {['cancelled', 'rejected', 'refunded'].includes(statusData.status) && (
          <div>
            <label className="input-label">Reason *</label>
            <textarea
              value={statusData.reason}
              onChange={(e) => setStatusData({ ...statusData, reason: e.target.value })}
              rows={3}
              className="input-field"
              placeholder="Please provide a reason for this action..."
              required
            />
          </div>
        )}

        {/* Notify Customer */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="notifyCustomer"
            checked={statusData.notifyCustomer}
            onChange={(e) => setStatusData({ ...statusData, notifyCustomer: e.target.checked })}
            className="h-4 w-4 text-primary-600 rounded border-gray-300"
          />
          <label htmlFor="notifyCustomer" className="text-sm text-gray-700">
            Notify customer via email
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !statusData.status}
            className="btn-primary"
          >
            {loading ? 'Updating...' : 'Update Status'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default UpdateStatus;