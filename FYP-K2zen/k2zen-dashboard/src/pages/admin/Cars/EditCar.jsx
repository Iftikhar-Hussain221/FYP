import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import CarForm from '../../../components/forms/CarForm';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';

const EditCar = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [carData, setCarData] = useState(null);

  useEffect(() => {
    fetchCar();
  }, [id]);

  const fetchCar = async () => {
    try {
      const response = await api.get(`/admin/cars/${id}`);
      setCarData(response.data.data.car);
    } catch (error) {
      toast.error('Failed to fetch car details');
      navigate('/admin/cars');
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
        if (!['capacity', 'location', 'insuranceInfo', 'features', 'featuredImage', 'galleryImages', 'images', '_id', '__v', 'createdAt', 'updatedAt', 'partner', 'createdBy', 'updatedBy', 'verifiedBy', 'verifiedAt'].includes(key)) {
          formData.append(key, data[key]);
        }
      });

      // Append complex fields as JSON strings
      formData.append('capacity', JSON.stringify(data.capacity));
      formData.append('location', JSON.stringify(data.location));
      formData.append('insuranceInfo', JSON.stringify(data.insuranceInfo));
      formData.append('features', JSON.stringify(data.features));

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

      await api.put(`/admin/cars/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Car updated successfully');
      navigate('/admin/cars');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update car');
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
          onClick={() => navigate('/admin/cars')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Car</h1>
          <p className="text-gray-600 mt-1">
            {carData?.make} {carData?.model} ({carData?.registrationNumber})
          </p>
        </div>
      </div>

      <div className="card">
        <CarForm
          initialData={carData}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default EditCar;