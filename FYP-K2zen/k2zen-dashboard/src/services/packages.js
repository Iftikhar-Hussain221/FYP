import api from './api';
import toast from 'react-hot-toast';

class PackageService {
  // Get all packages with filters
  async getAll(params = {}) {
    try {
      const response = await api.get('/packages', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get single package
  async getById(id) {
    try {
      const response = await api.get(`/packages/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Create package (admin)
  async create(packageData) {
    try {
      const response = await api.post('/admin/packages', packageData);
      toast.success('Package created successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update package (admin)
  async update(id, packageData) {
    try {
      const response = await api.put(`/admin/packages/${id}`, packageData);
      toast.success('Package updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Delete package (admin)
  async delete(id) {
    try {
      const response = await api.delete(`/admin/packages/${id}`);
      toast.success('Package deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Toggle package status (admin)
  async toggleStatus(id) {
    try {
      const response = await api.patch(`/admin/packages/${id}/toggle-status`);
      toast.success('Package status updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Upload package images (admin)
  async uploadImages(id, files, onProgress) {
    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`image${index}`, file);
      });
      
      const response = await api.post(`/admin/packages/${id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (onProgress) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percentCompleted);
          }
        },
      });
      
      toast.success('Images uploaded successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Delete package image (admin)
  async deleteImage(packageId, imageId) {
    try {
      const response = await api.delete(`/admin/packages/${packageId}/images/${imageId}`);
      toast.success('Image deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get featured packages
  async getFeatured(limit = 6) {
    try {
      const response = await api.get('/packages/featured', { params: { limit } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Search packages
  async search(query) {
    try {
      const response = await api.get('/packages/search', { params: { q: query } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get packages by destination
  async getByDestination(destination) {
    try {
      const response = await api.get('/packages/destination', { params: { destination } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get package statistics (admin)
  async getStats() {
    try {
      const response = await api.get('/admin/packages/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get package bookings (admin)
  async getBookings(packageId, params = {}) {
    try {
      const response = await api.get(`/admin/packages/${packageId}/bookings`, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new PackageService();