import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiX } from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import FileUpload from '../../../components/common/FileUpload';

const AddCar = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [partners, setPartners] = useState([]);
  const [formData, setFormData] = useState({
    model: '',
    make: '',
    year: new Date().getFullYear(),
    registrationNumber: '',
    partner: '',
    category: 'sedan',
    capacity: {
      seats: 4,
      luggage: 2,
    },
    features: [],
    pricePerDay: '',
    priceWithDriver: '',
    priceWithoutDriver: '',
    fuelType: 'petrol',
    transmission: 'manual',
    driverOption: 'both',
    availability: true,
    location: {
      city: '',
      address: '',
    },
    insuranceInfo: {
      provider: '',
      policyNumber: '',
      expiryDate: '',
    },
    description: '',
  });

  const [featuredImage, setFeaturedImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);

  const [newFeature, setNewFeature] = useState('');

  useEffect(() => {
    fetchPartners();
  }, []);

  const fetchPartners = async () => {
    try {
      const response = await api.get('/admin/partners?type=car');
      setPartners(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch partners');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    }
  };

  const handleCapacityChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      capacity: {
        ...prev.capacity,
        [field]: parseInt(value) || 0,
      },
    }));
  };

  const handleLocationChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        [field]: value,
      },
    }));
  };

  const handleInsuranceChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      insuranceInfo: {
        ...prev.insuranceInfo,
        [field]: value,
      },
    }));
  };

  const addFeature = () => {
    if (newFeature.trim() && !formData.features.includes(newFeature.trim())) {
      setFormData((prev) => ({
        ...prev,
        features: [...prev.features, newFeature.trim()],
      }));
      setNewFeature('');
    }
  };

  const removeFeature = (index) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.model || !formData.make || !formData.registrationNumber || !formData.partner || !formData.pricePerDay) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();

      // Append basic fields
      Object.keys(formData).forEach(key => {
        if (!['capacity', 'location', 'insuranceInfo', 'features', 'featuredImage', 'images'].includes(key)) {
          data.append(key, formData[key]);
        }
      });

      // Append complex fields as JSON
      data.append('capacity', JSON.stringify(formData.capacity));
      data.append('location', JSON.stringify(formData.location));
      data.append('insuranceInfo', JSON.stringify(formData.insuranceInfo));
      data.append('features', JSON.stringify(formData.features));

      // Append files
      if (featuredImage) {
        data.append('featuredImage', featuredImage);
      }
      if (galleryImages && galleryImages.length > 0) {
        galleryImages.forEach(file => {
          data.append('galleryImages', file);
        });
      }

      await api.post('/admin/cars', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Car created successfully');
      navigate('/admin/cars');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create car');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/cars')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Car</h1>
          <p className="text-gray-600 mt-1">Add a new car to the fleet</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Make *</label>
              <input
                type="text"
                name="make"
                value={formData.make}
                onChange={handleChange}
                className="input-field"
                required
                placeholder="e.g., Toyota"
              />
            </div>
            <div>
              <label className="input-label">Model *</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                className="input-field"
                required
                placeholder="e.g., Fortuner"
              />
            </div>
            <div>
              <label className="input-label">Year</label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="input-field"
                min="1990"
                max={new Date().getFullYear() + 1}
              />
            </div>
            <div>
              <label className="input-label">Registration Number *</label>
              <input
                type="text"
                name="registrationNumber"
                value={formData.registrationNumber}
                onChange={handleChange}
                className="input-field"
                required
                placeholder="e.g., LEJ-1234"
              />
            </div>
            <div>
              <label className="input-label">Partner *</label>
              <select
                name="partner"
                value={formData.partner}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="">Select Partner</option>
                {partners.map((partner) => (
                  <option key={partner._id} value={partner._id}>
                    {partner.name} - {partner.email}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="input-field"
              >
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
                <option value="jeep">Jeep</option>
                <option value="minibus">Minibus</option>
                <option value="coaster">Coaster</option>
                <option value="luxury">Luxury</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="input-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="input-field"
              placeholder="Describe the car, its condition, special features..."
            />
          </div>
        </div>

        {/* Capacity */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Capacity</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Seats</label>
              <input
                type="number"
                value={formData.capacity.seats}
                onChange={(e) => handleCapacityChange('seats', e.target.value)}
                className="input-field"
                min="1"
                max="50"
              />
            </div>
            <div>
              <label className="input-label">Luggage (pieces)</label>
              <input
                type="number"
                value={formData.capacity.luggage}
                onChange={(e) => handleCapacityChange('luggage', e.target.value)}
                className="input-field"
                min="0"
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Pricing</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="input-label">Price per Day (PKR) *</label>
              <input
                type="number"
                name="pricePerDay"
                value={formData.pricePerDay}
                onChange={handleChange}
                className="input-field"
                required
                min="0"
                step="100"
              />
            </div>
            <div>
              <label className="input-label">Price with Driver (PKR)</label>
              <input
                type="number"
                name="priceWithDriver"
                value={formData.priceWithDriver}
                onChange={handleChange}
                className="input-field"
                min="0"
                step="100"
              />
            </div>
            <div>
              <label className="input-label">Price without Driver (PKR)</label>
              <input
                type="number"
                name="priceWithoutDriver"
                value={formData.priceWithoutDriver}
                onChange={handleChange}
                className="input-field"
                min="0"
                step="100"
              />
            </div>
          </div>
        </div>

        {/* Specifications */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Specifications</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="input-label">Fuel Type</label>
              <select
                name="fuelType"
                value={formData.fuelType}
                onChange={handleChange}
                className="input-field"
              >
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="electric">Electric</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="input-label">Transmission</label>
              <select
                name="transmission"
                value={formData.transmission}
                onChange={handleChange}
                className="input-field"
              >
                <option value="manual">Manual</option>
                <option value="automatic">Automatic</option>
              </select>
            </div>
            <div>
              <label className="input-label">Driver Option</label>
              <select
                name="driverOption"
                value={formData.driverOption}
                onChange={handleChange}
                className="input-field"
              >
                <option value="with_driver">With Driver</option>
                <option value="without_driver">Without Driver</option>
                <option value="both">Both</option>
              </select>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Features</h3>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              className="input-field flex-1"
              placeholder="Add feature (e.g., AC, Bluetooth, GPS)..."
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
            />
            <button
              type="button"
              onClick={addFeature}
              className="btn-primary"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.features.map((feature, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {feature}
                <button
                  type="button"
                  onClick={() => removeFeature(index)}
                  className="hover:text-blue-900"
                >
                  <FiX className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Location */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Location</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">City</label>
              <input
                type="text"
                value={formData.location.city}
                onChange={(e) => handleLocationChange('city', e.target.value)}
                className="input-field"
                placeholder="e.g., Islamabad"
              />
            </div>
            <div>
              <label className="input-label">Address</label>
              <input
                type="text"
                value={formData.location.address}
                onChange={(e) => handleLocationChange('address', e.target.value)}
                className="input-field"
                placeholder="e.g., Blue Area"
              />
            </div>
          </div>
        </div>

        {/* Insurance Information */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Insurance Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="input-label">Provider</label>
              <input
                type="text"
                value={formData.insuranceInfo.provider}
                onChange={(e) => handleInsuranceChange('provider', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="input-label">Policy Number</label>
              <input
                type="text"
                value={formData.insuranceInfo.policyNumber}
                onChange={(e) => handleInsuranceChange('policyNumber', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="input-label">Expiry Date</label>
              <input
                type="date"
                value={formData.insuranceInfo.expiryDate}
                onChange={(e) => handleInsuranceChange('expiryDate', e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Availability */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Availability</h3>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="availability"
              checked={formData.availability}
              onChange={handleChange}
              className="w-4 h-4 text-primary-600 rounded"
            />
            <label className="text-sm text-gray-700">
              Car is available for booking
            </label>
          </div>
        </div>

        {/* Images */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Images</h3>
          <div className="mb-6">
            <label className="input-label">Featured Image *</label>
            <FileUpload
              maxFiles={1}
              onFilesSelected={(files) => setFeaturedImage(files[0]?.file)}
              onRemove={() => setFeaturedImage(null)}
            />
          </div>
          <div>
            <label className="input-label">Gallery Images</label>
            <FileUpload
              maxFiles={5}
              onFilesSelected={(files) => setGalleryImages(files.map(f => f.file))}
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/cars')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Creating...' : 'Create Car'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddCar;