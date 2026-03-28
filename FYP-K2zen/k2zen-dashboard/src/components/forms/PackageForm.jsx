import React, { useState, useEffect } from 'react';
import { FiPlus, FiX, FiSave } from 'react-icons/fi';
import FileUpload from '../common/FileUpload';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PackageForm = ({ initialData = {}, onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    title: initialData.title || '',
    description: initialData.description || '',
    shortDescription: initialData.shortDescription || '',
    price: initialData.price || '',
    discountPrice: initialData.discountPrice || '',
    duration: initialData.duration || '',
    maxPeople: initialData.maxPeople || '',
    locations: initialData.locations || [{ name: '', stay: '', activities: [] }],
    inclusions: initialData.inclusions || [],
    exclusions: initialData.exclusions || [],
    itinerary: initialData.itinerary || [{ day: 1, title: '', description: '' }],
    activities: initialData.activities || [],
    accommodation: initialData.accommodation || '',
    transport: initialData.transport || '',
    carType: initialData.carType || '',
    category: initialData.category || '',
    destination: initialData.destination || '',
    isActive: initialData.isActive ?? true,
    isFeatured: initialData.isFeatured ?? false,
  });

  const [featuredImage, setFeaturedImage] = useState(initialData.featuredImage || null);
  const [galleryImages, setGalleryImages] = useState(initialData.images || []);

  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [fetchingMeta, setFetchingMeta] = useState(false);

  useEffect(() => {
    const fetchMetadata = async () => {
      setFetchingMeta(true);
      try {
        const [catRes, destRes] = await Promise.all([
          api.get('/admin/categories'),
          api.get('/admin/destinations')
        ]);
        setCategories(catRes.data.data);
        setDestinations(destRes.data.data);
      } catch (error) {
        console.error('Failed to fetch metadata:', error);
      } finally {
        setFetchingMeta(false);
      }
    };
    fetchMetadata();
  }, []);

  const [newInclusion, setNewInclusion] = useState('');
  const [newExclusion, setNewExclusion] = useState('');
  const [newActivity, setNewActivity] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleLocationChange = (index, field, value) => {
    const updatedLocations = [...formData.locations];
    updatedLocations[index][field] = value;
    setFormData((prev) => ({ ...prev, locations: updatedLocations }));
  };

  const addLocation = () => {
    setFormData((prev) => ({
      ...prev,
      locations: [...prev.locations, { name: '', stay: '', activities: [] }],
    }));
  };

  const removeLocation = (index) => {
    setFormData((prev) => ({
      ...prev,
      locations: prev.locations.filter((_, i) => i !== index),
    }));
  };

  const handleItineraryChange = (index, field, value) => {
    const updatedItinerary = [...formData.itinerary];
    updatedItinerary[index][field] = value;
    setFormData((prev) => ({ ...prev, itinerary: updatedItinerary }));
  };

  const addItinerary = () => {
    const nextDay = formData.itinerary.length + 1;
    setFormData((prev) => ({
      ...prev,
      itinerary: [...prev.itinerary, { day: nextDay, title: '', description: '' }],
    }));
  };

  const removeItinerary = (index) => {
    setFormData((prev) => ({
      ...prev,
      itinerary: prev.itinerary.filter((_, i) => i !== index),
    }));
  };

  const addInclusion = () => {
    if (newInclusion.trim()) {
      setFormData((prev) => ({
        ...prev,
        inclusions: [...prev.inclusions, newInclusion.trim()],
      }));
      setNewInclusion('');
    }
  };

  const removeInclusion = (index) => {
    setFormData((prev) => ({
      ...prev,
      inclusions: prev.inclusions.filter((_, i) => i !== index),
    }));
  };

  const addExclusion = () => {
    if (newExclusion.trim()) {
      setFormData((prev) => ({
        ...prev,
        exclusions: [...prev.exclusions, newExclusion.trim()],
      }));
      setNewExclusion('');
    }
  };

  const removeExclusion = (index) => {
    setFormData((prev) => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== index),
    }));
  };

  const addActivity = () => {
    if (newActivity.trim()) {
      setFormData((prev) => ({
        ...prev,
        activities: [...prev.activities, newActivity.trim()],
      }));
      setNewActivity('');
    }
  };

  const removeActivity = (index) => {
    setFormData((prev) => ({
      ...prev,
      activities: prev.activities.filter((_, i) => i !== index),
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="input-label">Package Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="input-label">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Category</option>
              {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Main Destination *</label>
            <select
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Destination</option>
              {destinations.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Price (PKR) *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              className="input-field"
              required
              min="0"
            />
          </div>
          <div>
            <label className="input-label">Discount Price</label>
            <input
              type="number"
              name="discountPrice"
              value={formData.discountPrice}
              onChange={handleChange}
              className="input-field"
              min="0"
            />
          </div>
          <div>
            <label className="input-label">Duration (Days) *</label>
            <input
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              className="input-field"
              required
              min="1"
            />
          </div>
          <div>
            <label className="input-label">Max People *</label>
            <input
              type="number"
              name="maxPeople"
              value={formData.maxPeople}
              onChange={handleChange}
              className="input-field"
              required
              min="1"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="input-label">Short Description</label>
          <input
            type="text"
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
            className="input-field"
            placeholder="Brief overview of the package"
          />
        </div>

        <div className="mt-4">
          <label className="input-label">Full Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="input-field"
            required
          />
        </div>
      </div>

      {/* Locations */}
      <div className="form-section">
        <div className="flex items-center justify-between mb-3">
          <h4 className="form-section-title">Locations</h4>
          <button
            type="button"
            onClick={addLocation}
            className="btn-secondary text-sm py-1"
          >
            <FiPlus className="w-4 h-4 mr-1" /> Add Location
          </button>
        </div>

        {formData.locations.map((location, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <h5 className="font-medium">Location {index + 1}</h5>
              {formData.locations.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeLocation(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <FiX className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Location Name"
                value={location.name}
                onChange={(e) => handleLocationChange(index, 'name', e.target.value)}
                className="input-field text-sm"
              />
              <input
                type="text"
                placeholder="Stay (Hotel/Camp)"
                value={location.stay}
                onChange={(e) => handleLocationChange(index, 'stay', e.target.value)}
                className="input-field text-sm"
              />
              <input
                type="text"
                placeholder="Activities (comma separated)"
                value={location.activities.join(', ')}
                onChange={(e) => handleLocationChange(
                  index,
                  'activities',
                  e.target.value.split(',').map(s => s.trim())
                )}
                className="input-field text-sm"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Itinerary */}
      <div className="form-section">
        <div className="flex items-center justify-between mb-3">
          <h4 className="form-section-title">Daily Itinerary</h4>
          <button
            type="button"
            onClick={addItinerary}
            className="btn-secondary text-sm py-1"
          >
            <FiPlus className="w-4 h-4 mr-1" /> Add Day
          </button>
        </div>

        {formData.itinerary.map((item, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <h5 className="font-medium">Day {item.day}</h5>
              {formData.itinerary.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItinerary(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <FiX className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Title"
                value={item.title}
                onChange={(e) => handleItineraryChange(index, 'title', e.target.value)}
                className="input-field text-sm"
              />
              <textarea
                placeholder="Description"
                value={item.description}
                onChange={(e) => handleItineraryChange(index, 'description', e.target.value)}
                rows={2}
                className="input-field text-sm"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Inclusions */}
      <div className="form-section">
        <h4 className="form-section-title">Inclusions</h4>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newInclusion}
            onChange={(e) => setNewInclusion(e.target.value)}
            className="input-field text-sm flex-1"
            placeholder="Add inclusion..."
          />
          <button
            type="button"
            onClick={addInclusion}
            className="btn-primary text-sm py-2"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.inclusions.map((item, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
            >
              {item}
              <button
                type="button"
                onClick={() => removeInclusion(index)}
                className="hover:text-green-900"
              >
                <FiX className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Exclusions */}
      <div className="form-section">
        <h4 className="form-section-title">Exclusions</h4>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newExclusion}
            onChange={(e) => setNewExclusion(e.target.value)}
            className="input-field text-sm flex-1"
            placeholder="Add exclusion..."
          />
          <button
            type="button"
            onClick={addExclusion}
            className="btn-primary text-sm py-2"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.exclusions.map((item, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
            >
              {item}
              <button
                type="button"
                onClick={() => removeExclusion(index)}
                className="hover:text-red-900"
              >
                <FiX className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="form-section">
        <h4 className="form-section-title">Activities</h4>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newActivity}
            onChange={(e) => setNewActivity(e.target.value)}
            className="input-field text-sm flex-1"
            placeholder="Add activity..."
          />
          <button
            type="button"
            onClick={addActivity}
            className="btn-primary text-sm py-2"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.activities.map((item, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
            >
              {item}
              <button
                type="button"
                onClick={() => removeActivity(index)}
                className="hover:text-purple-900"
              >
                <FiX className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Options */}
      <div className="form-section">
        <h4 className="form-section-title">Options</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Accommodation</label>
            <select
              name="accommodation"
              value={formData.accommodation}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Select accommodation</option>
              <option value="standard_hotel">Standard Hotel</option>
              <option value="deluxe_hotel">Deluxe Hotel</option>
              <option value="luxury_resort">Luxury Resort</option>
              <option value="camping">Camping</option>
            </select>
          </div>
          <div>
            <label className="input-label">Transport</label>
            <select
              name="transport"
              value={formData.transport}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Select transport</option>
              <option value="with_car">With Car</option>
              <option value="without_car">Without Car</option>
            </select>
          </div>
          {formData.transport === 'with_car' && (
            <div>
              <label className="input-label">Car Type</label>
              <select
                name="carType"
                value={formData.carType}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">Select car type</option>
                <option value="jeep">Jeep</option>
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
                <option value="minibus">Minibus</option>
                <option value="coaster">Coaster</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Status */}
      <div className="form-section">
        <h4 className="form-section-title">Status</h4>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="rounded text-primary-600"
            />
            <span className="text-sm">Active</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleChange}
              className="rounded text-primary-600"
            />
            <span className="text-sm">Featured</span>
          </label>
        </div>
      </div>

      <div className="form-section">
        <h4 className="form-section-title">Images</h4>
        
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
            maxFiles={10}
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
          {loading ? 'Saving...' : initialData._id ? 'Update Package' : 'Create Package'}
        </button>
      </div>
    </form>
  );
};

export default PackageForm;