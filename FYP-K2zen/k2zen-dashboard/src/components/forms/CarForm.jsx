import React, { useState } from 'react';
import { FiPlus, FiX, FiSave, FiMapPin } from 'react-icons/fi';
import FileUpload from '../common/FileUpload';

const CarForm = ({ initialData = {}, onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    model: initialData.model || '',
    make: initialData.make || '',
    year: initialData.year || new Date().getFullYear(),
    registrationNumber: initialData.registrationNumber || '',
    partner: typeof initialData.partner === 'object' ? (initialData.partner._id || '') : (initialData.partner || ''),
    category: initialData.category || 'sedan',
    capacity: {
      seats: initialData.capacity?.seats || 4,
      luggage: initialData.capacity?.luggage || 2,
    },
    description: initialData.description || '',
    features: initialData.features || [],
    pricePerDay: initialData.pricePerDay || '',
    priceWithDriver: initialData.priceWithDriver || '',
    priceWithoutDriver: initialData.priceWithoutDriver || '',
    fuelType: initialData.fuelType || 'petrol',
    transmission: initialData.transmission || 'manual',
    driverOption: initialData.driverOption || 'both',
    availability: initialData.availability ?? true,
    location: {
      city: initialData.location?.city || '',
      address: initialData.location?.address || '',
    },
    insuranceInfo: {
      provider: initialData.insuranceInfo?.provider || '',
      policyNumber: initialData.insuranceInfo?.policyNumber || '',
      expiryDate: initialData.insuranceInfo?.expiryDate || '',
    },
    isActive: initialData.isActive ?? true,
  });

  const [featuredImage, setFeaturedImage] = useState(initialData.featuredImage || null);
  const [galleryImages, setGalleryImages] = useState(initialData.images || []);

  const [newFeature, setNewFeature] = useState('');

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
        [field]: parseInt(value) || '',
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
    if (newFeature.trim()) {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    // Extract raw files and existing image URLs for the submission
    const rawFeaturedImage = (featuredImage instanceof File) ? featuredImage : (featuredImage?.file || null);
    
    // Kept existing gallery images (those without a 'file' property but with a 'url')
    const keptImages = galleryImages.filter(img => !img.file && (img.url || typeof img === 'string')).map(img => {
      if (typeof img === 'string') return { url: img };
      return { url: img.url, publicId: img.publicId };
    });

    // New gallery images (those with a 'file' property)
    const newGalleryImages = galleryImages.map(img => img.file).filter(Boolean);
    
    onSubmit({ 
      ...formData, 
      featuredImage: rawFeaturedImage, 
      galleryImages: newGalleryImages,
      images: keptImages // Send existing images to keep
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="form-section">
        <h4 className="form-section-title">Basic Information</h4>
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
              placeholder="e.g., Toyota, Suzuki"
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
              placeholder="e.g., Fortuner, Cultus"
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
              min="2000"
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
        </div>
        <div className="mt-4">
          <label className="input-label">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="input-field"
            placeholder="Detailed description of the car..."
          />
        </div>
      </div>

      {/* Category & Specifications */}
      <div className="form-section">
        <h4 className="form-section-title">Category & Specifications</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="input-label">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="sedan">Sedan</option>
              <option value="suv">SUV</option>
              <option value="jeep">Jeep</option>
              <option value="minibus">Minibus</option>
              <option value="coaster">Coaster</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label className="input-label">Seating Capacity *</label>
            <input
              type="number"
              value={formData.capacity.seats}
              onChange={(e) => handleCapacityChange('seats', e.target.value)}
              className="input-field"
              required
              min="1"
              max="50"
            />
          </div>
          <div>
            <label className="input-label">Luggage Capacity (bags)</label>
            <input
              type="number"
              value={formData.capacity.luggage}
              onChange={(e) => handleCapacityChange('luggage', e.target.value)}
              className="input-field"
              min="0"
              max="20"
            />
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="form-section">
        <h4 className="form-section-title">Pricing (PKR per day)</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="input-label">Price per Day *</label>
            <input
              type="number"
              name="pricePerDay"
              value={formData.pricePerDay}
              onChange={handleChange}
              className="input-field"
              required
              min="0"
            />
          </div>
          <div>
            <label className="input-label">With Driver</label>
            <input
              type="number"
              name="priceWithDriver"
              value={formData.priceWithDriver}
              onChange={handleChange}
              className="input-field"
              min="0"
            />
          </div>
          <div>
            <label className="input-label">Without Driver</label>
            <input
              type="number"
              name="priceWithoutDriver"
              value={formData.priceWithoutDriver}
              onChange={handleChange}
              className="input-field"
              min="0"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="input-label">Driver Option</label>
          <select
            name="driverOption"
            value={formData.driverOption}
            onChange={handleChange}
            className="input-field"
          >
            <option value="with_driver">With Driver Only</option>
            <option value="without_driver">Without Driver Only</option>
            <option value="both">Both Options Available</option>
          </select>
        </div>
      </div>

      {/* Features */}
      <div className="form-section">
        <h4 className="form-section-title">Features & Amenities</h4>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newFeature}
            onChange={(e) => setNewFeature(e.target.value)}
            className="input-field text-sm flex-1"
            placeholder="Add feature (e.g., AC, Bluetooth, GPS)..."
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addFeature();
              }
            }}
          />
          <button
            type="button"
            onClick={addFeature}
            className="btn-primary text-sm py-2"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.features.map((feature, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
            >
              {feature}
              <button
                type="button"
                onClick={() => removeFeature(index)}
                className="hover:text-purple-900"
              >
                <FiX className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="form-section">
        <h4 className="form-section-title flex items-center gap-2">
          <FiMapPin className="w-4 h-4" /> Location
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="input-label">City *</label>
            <input
              type="text"
              value={formData.location.city}
              onChange={(e) => handleLocationChange('city', e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="input-label">Address</label>
            <input
              type="text"
              value={formData.location.address}
              onChange={(e) => handleLocationChange('address', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Insurance Information */}
      <div className="form-section">
        <h4 className="form-section-title">Insurance Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="input-label">Insurance Provider</label>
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

      {/* Status */}
      <div className="form-section">
        <h4 className="form-section-title">Status</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="availability"
              checked={formData.availability}
              onChange={handleChange}
              className="rounded text-primary-600"
            />
            <span className="text-sm">Available for booking</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="rounded text-primary-600"
            />
            <span className="text-sm">Car is active</span>
          </label>
        </div>
      </div>

      <div className="form-section">
        <h4 className="form-section-title">Car Images</h4>
        <div className="mb-6">
          <label className="input-label">Featured Image *</label>
          <FileUpload
            maxFiles={1}
            existingImages={featuredImage ? [featuredImage] : []}
            onFilesSelected={(files) => setFeaturedImage(files[0])}
            onRemove={() => setFeaturedImage(null)}
          />
        </div>
        <div>
          <label className="input-label">Gallery Images</label>
          <FileUpload
            maxFiles={5}
            existingImages={galleryImages}
            onFilesSelected={(files) => setGalleryImages(prev => [...prev, ...files])}
            onRemove={(img) => {
              if (img.preview) {
                setGalleryImages(prev => prev.filter(i => i.preview !== img.preview));
              } else {
                setGalleryImages(prev => prev.filter(i => (i.url || i) !== (img.url || img)));
              }
            }}
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          <FiSave className="w-4 h-4 mr-2" />
          {loading ? 'Saving...' : initialData._id ? 'Update Car' : 'Add Car'}
        </button>
      </div>
    </form>
  );
};

export default CarForm;