import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import PackageForm from '../../../components/forms/PackageForm';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';

const EditPackage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [packageData, setPackageData] = useState(null);

  useEffect(() => {
    fetchPackage();
  }, [id]);

  const fetchPackage = async () => {
    try {
      const response = await api.get(`/admin/packages/${id}`);
      setPackageData(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch package details');
      navigate('/admin/packages');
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
        if (key !== 'featuredImage' && key !== 'galleryImages' && key !== 'locations' && key !== 'itinerary' && key !== 'inclusions' && key !== 'exclusions' && key !== 'activities') {
          formData.append(key, data[key]);
        }
      });

      // Append complex fields as JSON strings
      formData.append('locations', JSON.stringify(data.locations));
      formData.append('itinerary', JSON.stringify(data.itinerary));
      formData.append('inclusions', JSON.stringify(data.inclusions));
      formData.append('exclusions', JSON.stringify(data.exclusions));
      formData.append('activities', JSON.stringify(data.activities));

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

      await api.put(`/admin/packages/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Package updated successfully');
      navigate('/admin/packages');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update package');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <Loader fullScreen />;
  }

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
          <h1 className="text-2xl font-bold text-gray-900">Edit Package</h1>
          <p className="text-gray-600 mt-1">{packageData?.title}</p>
        </div>
      </div>

      {/* Form */}
      <div className="card">
        <PackageForm
          initialData={packageData}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default EditPackage;