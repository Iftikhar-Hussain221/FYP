import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiMail, FiPhone, FiUser, FiBriefcase, FiFileText, FiTruck } from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const CreateCarPartner = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    partnerDetails: {
      companyName: '',
      licenseNumber: '',
      gstNumber: '',
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('partner.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        partnerDetails: {
          ...prev.partnerDetails,
          [field]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const generatePassword = () => {
    const length = 10;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setFormData((prev) => ({ ...prev, password }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Please fill all required fields');
      return;
    }

    if (!formData.email.match(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/)) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await api.post('/admin/partners/create-car-partner', formData);
      toast.success('Car partner created successfully');
      navigate('/admin/partners');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create partner');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/partners')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FiTruck className="text-primary-600" />
            Add Car Partner
          </h1>
          <p className="text-gray-600 mt-1">Create a new car rental partner account</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Account Information */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Account Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Full Name *</label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="pl-10 input-field"
                  required
                  placeholder="John Doe"
                />
              </div>
            </div>
            <div>
              <label className="input-label">Email *</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="pl-10 input-field"
                  required
                  placeholder="partner@example.com"
                />
              </div>
            </div>
            <div>
              <label className="input-label">Password *</label>
              <div className="relative">
                <FiFileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10 input-field pr-24"
                  required
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={generatePassword}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                >
                  Generate
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">Min. 6 characters</p>
            </div>
            <div>
              <label className="input-label">Phone Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="pl-10 input-field"
                  placeholder="+92 300 1234567"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Company Details */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Company Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Company Name *</label>
              <div className="relative">
                <FiBriefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="partner.companyName"
                  value={formData.partnerDetails.companyName}
                  onChange={handleChange}
                  className="pl-10 input-field"
                  required
                  placeholder="Company Name"
                />
              </div>
            </div>
            <div>
              <label className="input-label">License Number</label>
              <input
                type="text"
                name="partner.licenseNumber"
                value={formData.partnerDetails.licenseNumber}
                onChange={handleChange}
                className="input-field"
                placeholder="LIC-2024-001"
              />
            </div>
            <div>
              <label className="input-label">GST Number</label>
              <input
                type="text"
                name="partner.gstNumber"
                value={formData.partnerDetails.gstNumber}
                onChange={handleChange}
                className="input-field"
                placeholder="GST-12345-67890"
              />
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">📋 Partner Access</h4>
          <p className="text-sm text-blue-700">
            After creation, the partner will receive an email with login credentials.
            They will have access to:
          </p>
          <ul className="mt-2 text-sm text-blue-700 list-disc list-inside">
            <li>Manage their assigned cars</li>
            <li>Update car availability</li>
            <li>View and confirm bookings</li>
            <li>Upload car images</li>
            <li>View earnings dashboard</li>
          </ul>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/partners')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Creating...' : 'Create Car Partner'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCarPartner;