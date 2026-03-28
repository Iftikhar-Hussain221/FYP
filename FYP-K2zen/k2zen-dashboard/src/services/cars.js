import api from './api';
import toast from 'react-hot-toast';

class CarService {
  // Get all cars (public)
  async getAll(params = {}) {
    try {
      const response = await api.get('/cars', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get single car (public)
  async getById(id) {
    try {
      const response = await api.get(`/cars/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get all cars with filters
  async getAllAdmin(params = {}) {
    try {
      const response = await api.get('/admin/cars', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get car details
  async getAdminCar(id) {
    try {
      const response = await api.get(`/admin/cars/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Create car
  async create(carData) {
    try {
      const response = await api.post('/admin/cars', carData);
      toast.success('Car created successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update car
  async update(id, carData) {
    try {
      const response = await api.put(`/admin/cars/${id}`, carData);
      toast.success('Car updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Delete car
  async delete(id) {
    try {
      const response = await api.delete(`/admin/cars/${id}`);
      toast.success('Car deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Verify car
  async verify(id) {
    try {
      const response = await api.patch(`/admin/cars/${id}/verify`);
      toast.success('Car verified successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Toggle car status
  async toggleStatus(id) {
    try {
      const response = await api.patch(`/admin/cars/${id}/toggle-status`);
      toast.success('Car status updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update availability
  async updateAvailability(id, availabilityData) {
    try {
      const response = await api.patch(`/admin/cars/${id}/availability`, availabilityData);
      toast.success('Availability updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Upload car images
  async uploadImages(id, files, onProgress) {
    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`image${index}`, file);
      });
      
      const response = await api.post(`/admin/cars/${id}/images`, formData, {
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

  // Admin: Delete car image
  async deleteImage(carId, imageId) {
    try {
      const response = await api.delete(`/admin/cars/${carId}/images/${imageId}`);
      toast.success('Image deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get car statistics
  async getStats() {
    try {
      const response = await api.get('/admin/cars/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get my cars
  async getMyCars() {
    try {
      const response = await api.get('/partner/cars');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get single car
  async getMyCar(id) {
    try {
      const response = await api.get(`/partner/cars/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Update car
  async updateMyCar(id, carData) {
    try {
      const response = await api.put(`/partner/cars/${id}`, carData);
      toast.success('Car updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Update availability
  async updateMyAvailability(id, availabilityData) {
    try {
      const response = await api.patch(`/partner/cars/${id}/availability`, availabilityData);
      toast.success('Availability updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Check availability
  async checkAvailability(id, dates) {
    try {
      const response = await api.post(`/partner/cars/${id}/check-availability`, dates);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get dashboard stats
  async getDashboardStats() {
    try {
      const response = await api.get('/partner/cars/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get earnings
  async getEarnings(params = {}) {
    try {
      const response = await api.get('/partner/cars/earnings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new CarService();