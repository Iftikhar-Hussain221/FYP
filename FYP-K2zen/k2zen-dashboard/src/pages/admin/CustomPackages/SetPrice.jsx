import React, { useState } from 'react';
import { FiDollarSign, FiSave, FiX, FiInfo } from 'react-icons/fi';
import Modal from '../../../components/common/Modal';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const SetPrice = ({ isOpen, onClose, customPackage, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [priceData, setPriceData] = useState({
    finalPrice: customPackage?.finalPrice || '',
    adminNotes: '',
  });

  const handleSubmit = async () => {
    if (!priceData.finalPrice || priceData.finalPrice <= 0) {
      toast.error('Please enter a valid final price');
      return;
    }

    setLoading(true);
    try {
      await api.patch(`/admin/custom-packages/${customPackage._id}/set-price`, {
        finalPrice: parseFloat(priceData.finalPrice),
        adminNotes: priceData.adminNotes,
      });
      
      toast.success('Final price set successfully. Customer will be notified via email when approved.');
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to set price');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Set Final Price for Custom Package"
      size="lg"
    >
      <div className="space-y-6">
        {/* Customer Info Summary */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium mb-3">Request Summary</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Customer</p>
              <p className="font-medium">{customPackage?.user?.name}</p>
            </div>
            <div>
              <p className="text-gray-600">Destination</p>
              <p className="font-medium capitalize">{customPackage?.destination}</p>
            </div>
            <div>
              <p className="text-gray-600">Duration</p>
              <p className="font-medium">{customPackage?.duration?.totalDays} days</p>
            </div>
            <div>
              <p className="text-gray-600">People</p>
              <p className="font-medium">{customPackage?.numberOfPeople}</p>
            </div>
            <div>
              <p className="text-gray-600">Accommodation</p>
              <p className="font-medium capitalize">{customPackage?.accommodation?.replace('_', ' ')}</p>
            </div>
            <div>
              <p className="text-gray-600">Activities</p>
              <p className="font-medium">{customPackage?.activities?.length || 0} selected</p>
            </div>
          </div>
        </div>

        {/* Price Input */}
        <div>
          <label className="input-label">Final Price (PKR) *</label>
          <div className="relative mt-1">
            <FiDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="number"
              value={priceData.finalPrice}
              onChange={(e) => setPriceData({ ...priceData, finalPrice: e.target.value })}
              className="pl-10 input-field text-lg font-semibold"
              placeholder="Enter final price"
              min="0"
              step="1000"
            />
          </div>
        </div>

        {/* Admin Notes */}
        <div>
          <label className="input-label">Admin Notes (Optional)</label>
          <textarea
            value={priceData.adminNotes}
            onChange={(e) => setPriceData({ ...priceData, adminNotes: e.target.value })}
            rows={4}
            className="input-field"
            placeholder="Add any notes about pricing or special conditions..."
          />
        </div>

        {/* Email Info */}
        <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
          <FiInfo className="text-blue-600 w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">Email Notification</p>
            <p className="text-xs leading-relaxed">
              When you <strong>approve</strong> this package, a detailed email will automatically be sent to the customer with their complete itinerary and this final price.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="btn-secondary"
            disabled={loading}
          >
            <FiX className="w-4 h-4 mr-2" />
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !priceData.finalPrice}
            className="btn-primary"
          >
            <FiSave className="w-4 h-4 mr-2" />
            {loading ? 'Saving...' : 'Set Final Price'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SetPrice;