import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import HotelForm from '../../../components/forms/HotelForm';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';

const EditHotel = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [hotelData, setHotelData] = useState(null);

  useEffect(() => {
    fetchHotel();
  }, [id]);

  const fetchHotel = async () => {
    try {
      const response = await api.get(`/admin/hotels/${id}`);
      setHotelData(response.data.data.hotel);
    } catch (error) {
      toast.error('Failed to fetch hotel details');
      navigate('/admin/hotels');
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      
      // Append basic fields
      Object.keys(data).forEach(key => {
        if (!['location', 'contactInfo', 'rooms', 'policies', 'amenities', 'featuredImage', 'galleryImages', 'images', '_id', '__v', 'createdAt', 'updatedAt'].includes(key)) {
          formData.append(key, data[key]);
        }
      });

      // Append complex fields as JSON strings
      formData.append('location', JSON.stringify(data.location));
      formData.append('contactInfo', JSON.stringify(data.contactInfo));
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
      formData.append('policies', JSON.stringify(data.policies));
      formData.append('amenities', JSON.stringify(data.amenities));

      // Append files
      if (data.featuredImage instanceof File) {
        formData.append('featuredImage', data.featuredImage);
      }
      
      // Append which existing images to keep
      if (data.images && data.images.length > 0) {
        formData.append('images', JSON.stringify(data.images));
      }

      if (data.galleryImages && data.galleryImages.length > 0) {
        data.galleryImages.forEach(file => {
          if (file instanceof File) {
            formData.append('galleryImages', file);
          }
        });
      }

      await api.put(`/admin/hotels/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Hotel updated successfully');
      navigate('/admin/hotels');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update hotel');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <Loader fullScreen />;
  }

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
          <h1 className="text-2xl font-bold text-gray-900">Edit Hotel</h1>
          <p className="text-gray-600 mt-1">{hotelData?.name}</p>
        </div>
      </div>

      <div className="card">
        <HotelForm
          initialData={hotelData}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default EditHotel;