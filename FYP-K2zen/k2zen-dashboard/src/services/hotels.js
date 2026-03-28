import api from './api';
import toast from 'react-hot-toast';

class HotelService {
  // Get all hotels (public)
  async getAll(params = {}) {
    try {
      const response = await api.get('/hotels', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get single hotel (public)
  async getById(id) {
    try {
      const response = await api.get(`/hotels/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get all hotels with filters
  async getAllAdmin(params = {}) {
    try {
      const response = await api.get('/admin/hotels', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get hotel details
  async getAdminHotel(id) {
    try {
      const response = await api.get(`/admin/hotels/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Create hotel
  async create(hotelData) {
    try {
      const response = await api.post('/admin/hotels', hotelData);
      toast.success('Hotel created successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update hotel
  async update(id, hotelData) {
    try {
      const response = await api.put(`/admin/hotels/${id}`, hotelData);
      toast.success('Hotel updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Delete hotel
  async delete(id) {
    try {
      const response = await api.delete(`/admin/hotels/${id}`);
      toast.success('Hotel deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Verify hotel
  async verify(id) {
    try {
      const response = await api.patch(`/admin/hotels/${id}/verify`);
      toast.success('Hotel verified successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Toggle hotel status
  async toggleStatus(id) {
    try {
      const response = await api.patch(`/admin/hotels/${id}/toggle-status`);
      toast.success('Hotel status updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Upload hotel images
  async uploadImages(id, files, onProgress) {
    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`image${index}`, file);
      });
      
      const response = await api.post(`/admin/hotels/${id}/images`, formData, {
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

  // Admin: Delete hotel image
  async deleteImage(hotelId, imageId) {
    try {
      const response = await api.delete(`/admin/hotels/${hotelId}/images/${imageId}`);
      toast.success('Image deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Add room
  async addRoom(hotelId, roomData) {
    try {
      const response = await api.post(`/admin/hotels/${hotelId}/rooms`, roomData);
      toast.success('Room added successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update room
  async updateRoom(hotelId, roomId, roomData) {
    try {
      const response = await api.put(`/admin/hotels/${hotelId}/rooms/${roomId}`, roomData);
      toast.success('Room updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Delete room
  async deleteRoom(hotelId, roomId) {
    try {
      const response = await api.delete(`/admin/hotels/${hotelId}/rooms/${roomId}`);
      toast.success('Room deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get hotel statistics
  async getStats() {
    try {
      const response = await api.get('/admin/hotels/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get my hotel
  async getMyHotel() {
    try {
      const response = await api.get('/partner/hotels/my-hotel');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Update my hotel
  async updateMyHotel(hotelData) {
    try {
      const response = await api.put('/partner/hotels/my-hotel', hotelData);
      toast.success('Hotel updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get hotel rooms
  async getMyRooms() {
    try {
      const response = await api.get('/partner/hotels/rooms');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Add room
  async addMyRoom(roomData) {
    try {
      const response = await api.post('/partner/hotels/rooms', roomData);
      toast.success('Room added successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Update room
  async updateMyRoom(roomId, roomData) {
    try {
      const response = await api.put(`/partner/hotels/rooms/${roomId}`, roomData);
      toast.success('Room updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Delete room
  async deleteMyRoom(roomId) {
    try {
      const response = await api.delete(`/partner/hotels/rooms/${roomId}`);
      toast.success('Room deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get dashboard stats
  async getDashboardStats() {
    try {
      const response = await api.get('/partner/hotels/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new HotelService();