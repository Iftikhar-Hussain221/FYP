import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import HotelForm from '../../../components/forms/HotelForm';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const AddHotel = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [partners, setPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState('');

  const fetchPartners = async () => {
    try {
      const response = await api.get('/admin/partners?type=hotel');
      setPartners(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch partners:', error);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const handleSubmit = async (data) => {
    if (!selectedPartner) {
        toast.error('Please select a Partner first from the dropdown at the top.');
        return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      
      // Append basic fields
      Object.keys(data).forEach(key => {
        if (!['location', 'contactInfo', 'rooms', 'policies', 'amenities', 'featuredImage', 'galleryImages', 'images'].includes(key)) {
          formData.append(key, data[key]);
        }
      });

      // Append Partner explicitly
      formData.append('partner', selectedPartner);

      // Append complex fields as JSON strings
      formData.append('location', JSON.stringify(data.location));
      formData.append('contactInfo', JSON.stringify(data.contactInfo));
      formData.append('policies', JSON.stringify(data.policies));
      formData.append('amenities', JSON.stringify(data.amenities));

      // Append room data and handle room-specific images
      const roomsToSend = data.rooms.map((room, index) => {
        // Find new file uploads for this room
        if (room.images && Array.isArray(room.images)) {
           room.images.forEach(img => {
             if (img.file instanceof File) {
                 formData.append(`roomImages_${index}`, img.file);
             } else if (img instanceof File) {
                 formData.append(`roomImages_${index}`, img);
             }
           });
           
           // Keep only existing image paths in the JSON, not File objects
           const existingImages = room.images.filter(img => !(img instanceof File) && !(img.file instanceof File));
           return { ...room, images: existingImages };
        }
        return room;
      });
      formData.append('rooms', JSON.stringify(roomsToSend));

      // Append files
      if (data.featuredImage instanceof File) {
        formData.append('featuredImage', data.featuredImage);
      }
      
      if (data.galleryImages && data.galleryImages.length > 0) {
        data.galleryImages.forEach(file => {
          if (file instanceof File) {
            formData.append('galleryImages', file);
          }
        });
      }

      await api.post('/admin/hotels', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Hotel created successfully');
      navigate('/admin/hotels');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create hotel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/hotels')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Hotel</h1>
          <p className="text-gray-600 mt-1">Create a new hotel listing</p>
        </div>
      </div>

      <div className="card">
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
             <label className="input-label mb-2 block font-semibold text-gray-900">Select Partner *</label>
             <p className="text-sm text-gray-500 mb-3">You MUST select a Partner to assign this hotel to before submitting.</p>
             <select
                className="input-field max-w-md bg-white"
                value={selectedPartner}
                onChange={(e) => setSelectedPartner(e.target.value)}
                required
             >
                <option value="">Select a partner</option>
                {partners.map(p => (
                   <option key={p._id} value={p._id}>{p.name} - {p.email}</option>
                ))}
             </select>
        </div>

        <HotelForm
          initialData={{}}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default AddHotel;