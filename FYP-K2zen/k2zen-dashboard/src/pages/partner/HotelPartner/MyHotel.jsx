import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEdit,
  FiMapPin,
  FiStar,
  FiPhone,
  FiMail,
  FiHome,
  FiUsers,
  FiClock,
  FiDollarSign,
  FiImage,
  FiCheckCircle,
  FiXCircle,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import FileUpload from '../../../components/common/FileUpload';
import { getImageUrl } from '../../../utils/formatters';

const MyHotel = () => {
  const [loading, setLoading] = useState(true);
  const [hotel, setHotel] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [featuredImage, setFeaturedImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);

  useEffect(() => {
    fetchMyHotel();
  }, []);

  const fetchMyHotel = async () => {
    try {
      const response = await api.get('/partner/hotels/my-hotel');
      const hotelData = response.data.data?.hotel || response.data.data;
      setHotel(hotelData);
      setFormData(hotelData || {});
      if (hotelData?.featuredImage) setFeaturedImage(hotelData.featuredImage);
      if (hotelData?.images) setGalleryImages(hotelData.images);
    } catch (error) {
      toast.error('Failed to fetch hotel details');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = new FormData();
      
      // Append basic fields
      const allowedUpdates = ['name', 'description', 'starRating', 'isActive'];
      allowedUpdates.forEach(key => {
        if (formData[key] !== undefined) {
          data.append(key, formData[key]);
        }
      });

      // Append complex fields as JSON
      data.append('location', JSON.stringify(formData.location));
      data.append('contactInfo', JSON.stringify(formData.contactInfo));
      data.append('policies', JSON.stringify(formData.policies));
      data.append('amenities', JSON.stringify(formData.amenities));

      // Append files
      const rawFeaturedImage = featuredImage?.file || (typeof featuredImage === 'string' ? null : featuredImage);
      if (rawFeaturedImage instanceof File) {
        data.append('featuredImage', rawFeaturedImage);
      }
      
      const rawGalleryImages = galleryImages.map(img => img.file || (typeof img === 'string' ? null : img)).filter(Boolean);
      rawGalleryImages.forEach(file => {
        if (file instanceof File) {
          data.append('galleryImages', file);
        }
      });

      await api.put(`/partner/hotels/${hotel._id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Hotel updated successfully');
      setEditing(false);
      setFeaturedImage(null);
      setGalleryImages([]);
      fetchMyHotel();
    } catch (error) {
      toast.error('Failed to update hotel');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (files) => {
    const data = new FormData();
    files.forEach(file => data.append('galleryImages', file.file));

    try {
      await api.post(`/partner/hotels/${hotel._id}/images`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Images uploaded successfully');
      fetchMyHotel();
    } catch (error) {
      toast.error('Failed to upload images');
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <FiStar
            key={i}
            className={`w-5 h-5 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
              }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!hotel) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <FiHome className="w-16 h-16 text-gray-300" />
        <h2 className="text-xl font-semibold text-gray-900">No Hotel Assigned</h2>
        <p className="text-gray-600 text-center max-w-md">
          You haven't been assigned to a hotel yet. Please contact the administrator to get started.
        </p>
        <Link to="/dashboard" className="btn-primary">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Hotel</h1>
          <p className="text-gray-600 mt-1">Manage your hotel information</p>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="btn-primary"
          >
            <FiEdit className="w-4 h-4 mr-2" />
            Edit Hotel
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={() => {
                setEditing(false);
                setFormData(hotel);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiStar className="text-yellow-500" />
            <span className="text-sm text-gray-600">Rating</span>
          </div>
          <p className="text-2xl font-bold">{hotel.starRating || 0} ★</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiHome className="text-blue-600" />
            <span className="text-sm text-gray-600">Total Rooms</span>
          </div>
          <p className="text-2xl font-bold">{hotel.rooms?.length || 0}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiClock className="text-green-600" />
            <span className="text-sm text-gray-600">Check-in</span>
          </div>
          <p className="text-2xl font-bold">{hotel.policies?.checkIn || '14:00'}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <FiClock className="text-orange-600" />
            <span className="text-sm text-gray-600">Check-out</span>
          </div>
          <p className="text-2xl font-bold">{hotel.policies?.checkOut || '12:00'}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Basic Information</h3>

            {editing ? (
              <div className="space-y-4">
                <div>
                  <label className="input-label">Hotel Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="input-label">Description</label>
                  <textarea
                    name="description"
                    value={formData.description || ''}
                    onChange={handleInputChange}
                    rows={4}
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Star Rating</label>
                    <select
                      name="starRating"
                      value={formData.starRating || 3}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      {[1, 2, 3, 4, 5].map(r => (
                        <option key={r} value={r}>{r} Star</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Status</label>
                    <select
                      name="isActive"
                      value={formData.isActive ? 'active' : 'inactive'}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        isActive: e.target.value === 'active'
                      }))}
                      className="input-field"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Hotel Name</p>
                  <p className="font-medium text-lg">{hotel.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Description</p>
                  <p className="text-gray-700">{hotel.description || 'No description provided.'}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Star Rating</p>
                    <div className="flex items-center gap-2">
                      {renderStars(hotel.starRating)}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <StatusBadge status={hotel.isActive ? 'active' : 'inactive'} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Location */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Location</h3>

            {editing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">City</label>
                    <input
                      type="text"
                      value={formData.location?.city || ''}
                      onChange={(e) => handleNestedChange('location', 'city', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="input-label">Area</label>
                    <input
                      type="text"
                      value={formData.location?.area || ''}
                      onChange={(e) => handleNestedChange('location', 'area', e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="input-label">Address</label>
                  <input
                    type="text"
                    value={formData.location?.address || ''}
                    onChange={(e) => handleNestedChange('location', 'address', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <FiMapPin className="text-primary-600 w-5 h-5 mt-1" />
                <div>
                  <p className="font-medium">
                    {[hotel.location?.city, hotel.location?.area].filter(Boolean).join(', ')}
                  </p>
                  <p className="text-gray-600">{hotel.location?.address}</p>
                </div>
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>

            {editing ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Phone</label>
                  <input
                    type="text"
                    value={formData.contactInfo?.phone || ''}
                    onChange={(e) => handleNestedChange('contactInfo', 'phone', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="input-label">Email</label>
                  <input
                    type="email"
                    value={formData.contactInfo?.email || ''}
                    onChange={(e) => handleNestedChange('contactInfo', 'email', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {hotel.contactInfo?.phone && (
                  <div className="flex items-center gap-3">
                    <FiPhone className="text-gray-400" />
                    <span>{hotel.contactInfo.phone}</span>
                  </div>
                )}
                {hotel.contactInfo?.email && (
                  <div className="flex items-center gap-3">
                    <FiMail className="text-gray-400" />
                    <span>{hotel.contactInfo.email}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Images & Amenities */}
        <div className="space-y-6">
          {/* Images */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Images</h3>

            {editing ? (
              <div className="space-y-6">
                <div className="mb-6">
                  <label className="input-label">Featured Image</label>
                  <FileUpload
                    maxFiles={1}
                    existingImages={featuredImage ? [featuredImage] : (hotel.featuredImage ? [hotel.featuredImage] : [])}
                    onFilesSelected={(files) => setFeaturedImage(files[0])}
                    onRemove={() => setFeaturedImage(null)}
                  />
                </div>
                <div>
                  <label className="input-label">Gallery Images</label>
                  <FileUpload
                    maxFiles={10}
                    existingImages={[...(hotel.images || []), ...galleryImages]}
                    onFilesSelected={(files) => setGalleryImages(prev => [...prev, ...files])}
                    onRemove={(img) => {
                      if (img.preview) {
                        setGalleryImages(prev => prev.filter(i => i.preview !== img.preview));
                      } else {
                        console.log('Remove existing image:', img);
                      }
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {hotel.featuredImage && (
                  <div className="col-span-2">
                    <img
                      src={getImageUrl(hotel.featuredImage.url)}
                      alt="Featured"
                      className="w-full h-40 object-cover rounded-lg cursor-pointer"
                      onClick={() => setSelectedImage(getImageUrl(hotel.featuredImage.url))}
                    />
                  </div>
                )}
                {hotel.images?.map((image, index) => (
                  <img
                    key={index}
                    src={getImageUrl(image.url)}
                    alt={`Hotel ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg cursor-pointer"
                    onClick={() => setSelectedImage(getImageUrl(image.url))}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Amenities */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {hotel.amenities?.map((amenity, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Verification Status */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Verification Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Hotel Verified</span>
                {hotel.verified ? (
                  <span className="badge badge-success">Verified</span>
                ) : (
                  <span className="badge badge-warning">Pending</span>
                )}
              </div>
              {!hotel.verified && (
                <p className="text-sm text-gray-500">
                  Your hotel is pending verification. This process usually takes 1-2 business days.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Preview"
            className="max-w-full max-h-full rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default MyHotel;