import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import PackageForm from '../../../components/forms/PackageForm';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const AddPackage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      
      // Append basic fields
      Object.keys(data).forEach(key => {
        if (key !== 'featuredImage' && key !== 'galleryImages' && key !== 'locations' && key !== 'itinerary' && key !== 'inclusions' && key !== 'exclusions' && key !== 'activities' && key !== 'images') {
          formData.append(key, data[key]);
        }
      });

      // Append complex fields as JSON strings (guard against undefined)
      formData.append('locations', JSON.stringify(data.locations || []));
      formData.append('itinerary', JSON.stringify(data.itinerary || []));
      formData.append('inclusions', JSON.stringify(data.inclusions || []));
      formData.append('exclusions', JSON.stringify(data.exclusions || []));
      formData.append('activities', JSON.stringify(data.activities || []));
      if (data.images && data.images.length > 0) {
        formData.append('images', JSON.stringify(data.images));
      }

      // Append files
      if (data.featuredImage) {
        formData.append('featuredImage', data.featuredImage);
      }
      if (data.galleryImages && data.galleryImages.length > 0) {
        data.galleryImages.forEach(file => {
          formData.append('galleryImages', file);
        });
      }

      await api.post('/admin/packages', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Package created successfully');
      navigate('/admin/packages');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create package');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/packages')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Package</h1>
          <p className="text-gray-600 mt-1">Create a new tour package</p>
        </div>
      </div>

      {/* Form */}
      <div className="card">
        <PackageForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
};

export default AddPackage;