import React, { useState } from 'react';
import { FiPlus, FiX, FiSave, FiMapPin } from 'react-icons/fi';
import FileUpload from '../common/FileUpload';

const HotelForm = ({ initialData = {}, onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    description: initialData.description || '',
    starRating: initialData.starRating || '',
    location: {
      city: initialData.location?.city || '',
      area: initialData.location?.area || '',
      address: initialData.location?.address || '',
      coordinates: {
        lat: initialData.location?.coordinates?.lat || '',
        lng: initialData.location?.coordinates?.lng || '',
      },
    },
    policies: {
      checkIn: initialData.policies?.checkIn || '14:00',
      checkOut: initialData.policies?.checkOut || '12:00',
      cancellationPolicy: initialData.policies?.cancellationPolicy || '',
      childPolicy: initialData.policies?.childPolicy || '',
      petPolicy: initialData.policies?.petPolicy || '',
    },
    isActive: initialData.isActive ?? true,
    contactInfo: {
      phone: initialData.contactInfo?.phone || '',
      email: initialData.contactInfo?.email || '',
    },
    rooms: initialData.rooms || [],
  });

  const [featuredImage, setFeaturedImage] = useState(initialData.featuredImage || null);
  const [galleryImages, setGalleryImages] = useState(initialData.images || []);

  const [newAmenity, setNewAmenity] = useState('');
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [currentRoom, setCurrentRoom] = useState({
    type: 'double',
    name: '',
    description: '',
    pricePerNight: '',
    capacity: '',
    bedType: '',
    amenities: [],
    images: [],
    totalRooms: '',
    availableRooms: '',
    isActive: true,
  });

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

  const handleLocationChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        [field]: value,
      },
    }));
  };

  const handleCoordinatesChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        coordinates: {
          ...prev.location.coordinates,
          [field]: value,
        },
      },
    }));
  };

  const handleContactChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        [field]: value,
      },
    }));
  };

  const handlePolicyChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      policies: {
        ...prev.policies,
        [field]: value,
      },
    }));
  };

  const handleRoomChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurrentRoom((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const addRoomAmenity = (amenity) => {
    if (amenity.trim() && !currentRoom.amenities.includes(amenity.trim())) {
      setCurrentRoom((prev) => ({
        ...prev,
        amenities: [...prev.amenities, amenity.trim()],
      }));
    }
  };

  const removeRoomAmenity = (index) => {
    setCurrentRoom((prev) => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index),
    }));
  };

  const addRoom = () => {
    if (currentRoom.name && currentRoom.pricePerNight && currentRoom.capacity && currentRoom.totalRooms) {
      const newRoom = {
        ...currentRoom,
        availableRooms: currentRoom.totalRooms,
        _id: currentRoom._id || Date.now().toString(),
      };
      
      if (currentRoom._id && currentRoom._id.toString().length > 20) {
        // Update existing room (detecting valid ObjectId length roughly)
        setFormData((prev) => ({
          ...prev,
          rooms: prev.rooms.map((room) =>
            room._id === currentRoom._id ? newRoom : room
          ),
        }));
      } else {
        // Add new room (or update a temp room)
        const existingRoomIdx = formData.rooms.findIndex(r => r._id === currentRoom._id);
        if (existingRoomIdx > -1) {
            setFormData(prev => ({
                ...prev,
                rooms: prev.rooms.map(r => r._id === currentRoom._id ? newRoom : r)
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                rooms: [...prev.rooms, newRoom],
            }));
        }
      }
      
      setCurrentRoom({
        type: 'double',
        name: '',
        description: '',
        pricePerNight: '',
        capacity: '',
        bedType: '',
        amenities: [],
        images: [],
        totalRooms: '',
        availableRooms: '',
        isActive: true,
      });
      setShowRoomForm(false);
    }
  };

  const editRoom = (room) => {
    setCurrentRoom(room);
    setShowRoomForm(true);
  };

  const deleteRoom = (roomId) => {
    setFormData((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((room) => room._id !== roomId),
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
      images: keptImages, // Send existing images to keep
      amenities: [] // Explicitly clear amenities
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="form-section">
        <h4 className="form-section-title">Basic Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="input-label">Hotel Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="input-label">Star Rating</label>
            <select
              name="starRating"
              value={formData.starRating}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Select rating</option>
              {[1, 2, 3, 4, 5].map((num) => (
                <option key={num} value={num}>{num} Star</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="input-label">Description *</label>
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

      {/* Location */}
      <div className="form-section">
        <h4 className="form-section-title flex items-center gap-2">
          <FiMapPin className="w-4 h-4" /> Location
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <label className="input-label">Area</label>
            <input
              type="text"
              value={formData.location.area}
              onChange={(e) => handleLocationChange('area', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="input-label">Address *</label>
            <input
              type="text"
              value={formData.location.address}
              onChange={(e) => handleLocationChange('address', e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="input-label">Latitude</label>
            <input
              type="number"
              step="any"
              value={formData.location.coordinates.lat}
              onChange={(e) => handleCoordinatesChange('lat', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="input-label">Longitude</label>
            <input
              type="number"
              step="any"
              value={formData.location.coordinates.lng}
              onChange={(e) => handleCoordinatesChange('lng', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </div>
      
      {/* Contact Information */}
      <div className="form-section">
        <h4 className="form-section-title">Contact Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Phone *</label>
            <input
              type="tel"
              value={formData.contactInfo.phone}
              onChange={(e) => handleContactChange('phone', e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="input-label">Email *</label>
            <input
              type="email"
              value={formData.contactInfo.email}
              onChange={(e) => handleContactChange('email', e.target.value)}
              className="input-field"
              required
            />
          </div>
        </div>
      </div>

      {/* Rooms Management */}
      <div className="form-section">
        <div className="flex items-center justify-between mb-4">
          <h4 className="form-section-title">Rooms</h4>
          <button
            type="button"
            onClick={() => {
              setCurrentRoom({
                type: 'double',
                name: '',
                description: '',
                pricePerNight: '',
                capacity: '',
                bedType: '',
                amenities: [],
                images: [],
                totalRooms: '',
                availableRooms: '',
                isActive: true,
              });
              setShowRoomForm(true);
            }}
            className="btn-primary text-sm py-2"
          >
            <FiPlus className="w-4 h-4 mr-1" /> Add Room
          </button>
        </div>

        {/* Room Form Modal */}
        {showRoomForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">
                    {currentRoom._id ? 'Edit Room' : 'Add New Room'}
                  </h3>
                  <button
                    onClick={() => setShowRoomForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">Room Type *</label>
                      <select
                        name="type"
                        value={currentRoom.type}
                        onChange={handleRoomChange}
                        className="input-field"
                      >
                        <option value="single">Single</option>
                        <option value="double">Double</option>
                        <option value="twin">Twin</option>
                        <option value="suite">Suite</option>
                        <option value="deluxe">Deluxe</option>
                        <option value="dormitory">Dormitory</option>
                      </select>
                    </div>
                    <div>
                      <label className="input-label">Room Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={currentRoom.name}
                        onChange={handleRoomChange}
                        className="input-field"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="input-label">Description</label>
                    <textarea
                      name="description"
                      value={currentRoom.description}
                      onChange={handleRoomChange}
                      rows={2}
                      className="input-field"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">Price per Night (PKR) *</label>
                      <input
                        type="number"
                        name="pricePerNight"
                        value={currentRoom.pricePerNight}
                        onChange={handleRoomChange}
                        className="input-field"
                        required
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="input-label">Capacity (People) *</label>
                      <input
                        type="number"
                        name="capacity"
                        value={currentRoom.capacity}
                        onChange={handleRoomChange}
                        className="input-field"
                        required
                        min="1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">Bed Type</label>
                      <input
                        type="text"
                        name="bedType"
                        value={currentRoom.bedType}
                        onChange={handleRoomChange}
                        className="input-field"
                        placeholder="e.g., King, Queen, Twin"
                      />
                    </div>
                    <div>
                      <label className="input-label">Total Rooms *</label>
                      <input
                        type="number"
                        name="totalRooms"
                        value={currentRoom.totalRooms}
                        onChange={handleRoomChange}
                        className="input-field"
                        required
                        min="1"
                      />
                    </div>
                  </div>


                  <div>
                    <label className="input-label">Room Images</label>
                    <FileUpload
                      maxFiles={5}
                      existingImages={currentRoom.images}
                      onFilesSelected={(files) => {
                        setCurrentRoom(prev => ({
                          ...prev,
                          images: [...prev.images, ...files]
                        }));
                      }}
                      onRemove={(img) => {
                        setCurrentRoom(prev => ({
                          ...prev,
                          images: prev.images.filter(i => {
                            if (img.preview) return i.preview !== img.preview;
                            return (i.url || i) !== (img.url || img);
                          })
                        }));
                      }}
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={currentRoom.isActive}
                      onChange={handleRoomChange}
                      className="rounded text-primary-600 mr-2"
                    />
                    <label className="text-sm">Room is active</label>
                  </div>

                  <div className="flex justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowRoomForm(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={addRoom}
                      className="btn-primary"
                    >
                      {currentRoom._id ? 'Update Room' : 'Add Room'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Rooms List */}
        <div className="space-y-3">
          {formData.rooms.map((room, index) => (
            <div
              key={room._id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-medium text-gray-900">{room.name}</h5>
                  <p className="text-sm text-gray-600">
                    Type: {room.type} | Capacity: {room.capacity} persons | 
                    Price: PKR {room.pricePerNight}/night
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Total: {room.totalRooms} rooms | Available: {room.availableRooms || room.totalRooms}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => editRoom(room)}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRoom(room._id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {formData.rooms.length === 0 && (
            <p className="text-center text-gray-500 py-4">
              No rooms added yet. Click "Add Room" to add your first room.
            </p>
          )}
        </div>
      </div>

      {/* Policies */}
      <div className="form-section">
        <h4 className="form-section-title">Hotel Policies</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Check-in Time</label>
            <input
              type="text"
              value={formData.policies.checkIn}
              onChange={(e) => handlePolicyChange('checkIn', e.target.value)}
              className="input-field"
              placeholder="e.g., 14:00"
            />
          </div>
          <div>
            <label className="input-label">Check-out Time</label>
            <input
              type="text"
              value={formData.policies.checkOut}
              onChange={(e) => handlePolicyChange('checkOut', e.target.value)}
              className="input-field"
              placeholder="e.g., 12:00"
            />
          </div>
          <div className="md:col-span-2">
            <label className="input-label">Cancellation Policy</label>
            <textarea
              value={formData.policies.cancellationPolicy}
              onChange={(e) => handlePolicyChange('cancellationPolicy', e.target.value)}
              rows={2}
              className="input-field"
              placeholder="Describe cancellation policy..."
            />
          </div>
          <div>
            <label className="input-label">Child Policy</label>
            <input
              type="text"
              value={formData.policies.childPolicy}
              onChange={(e) => handlePolicyChange('childPolicy', e.target.value)}
              className="input-field"
              placeholder="e.g., Children under 12 stay free"
            />
          </div>
          <div>
            <label className="input-label">Pet Policy</label>
            <input
              type="text"
              value={formData.policies.petPolicy}
              onChange={(e) => handlePolicyChange('petPolicy', e.target.value)}
              className="input-field"
              placeholder="e.g., Pets allowed with fee"
            />
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="form-section">
        <h4 className="form-section-title">Status</h4>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="rounded text-primary-600"
          />
          <label className="text-sm">Hotel is active and visible to customers</label>
        </div>
      </div>

      <div className="form-section">
        <h4 className="form-section-title">Hotel Images</h4>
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
          {loading ? 'Saving...' : initialData._id ? 'Update Hotel' : 'Create Hotel'}
        </button>
      </div>
    </form>
  );
};

export default HotelForm;