import api from './api';
import toast from 'react-hot-toast';

class PartnerService {
  // Admin: Get all partners
  async getAll(params = {}) {
    try {
      const response = await api.get('/admin/partners', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get partner details
  async getById(id) {
    try {
      const response = await api.get(`/admin/partners/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Create hotel partner
  async createHotelPartner(partnerData) {
    try {
      const response = await api.post('/admin/partners/create-hotel-partner', partnerData);
      toast.success('Hotel partner created successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Create car partner
  async createCarPartner(partnerData) {
    try {
      const response = await api.post('/admin/partners/create-car-partner', partnerData);
      toast.success('Car partner created successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update partner
  async update(id, partnerData) {
    try {
      const response = await api.put(`/admin/partners/${id}`, partnerData);
      toast.success('Partner updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Delete partner
  async delete(id) {
    try {
      const response = await api.delete(`/admin/partners/${id}`);
      toast.success('Partner deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Verify partner
  async verify(id) {
    try {
      const response = await api.patch(`/admin/partners/${id}/verify`);
      toast.success('Partner verified successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Toggle partner status (block/unblock)
  async toggleStatus(id, action, reason = '') {
    try {
      const response = await api.patch(`/admin/partners/${id}/toggle-status`, { action, reason });
      toast.success(`Partner ${action}ed successfully`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get partner statistics
  async getStats() {
    try {
      const response = await api.get('/admin/partners/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get partner hotels
  async getPartnerHotels(partnerId, params = {}) {
    try {
      const response = await api.get(`/admin/partners/${partnerId}/hotels`, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get partner cars
  async getPartnerCars(partnerId, params = {}) {
    try {
      const response = await api.get(`/admin/partners/${partnerId}/cars`, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get partner bookings
  async getPartnerBookings(partnerId, params = {}) {
    try {
      const response = await api.get(`/admin/partners/${partnerId}/bookings`, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get own profile
  async getMyProfile() {
    try {
      const response = await api.get('/partner/profile');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Update own profile
  async updateMyProfile(profileData) {
    try {
      const response = await api.put('/partner/profile', profileData);
      toast.success('Profile updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get dashboard stats
  async getDashboardStats(type) {
    try {
      const endpoint = type === 'hotel' 
        ? '/partner/hotels/dashboard/stats'
        : '/partner/cars/dashboard/stats';
      const response = await api.get(endpoint);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new PartnerService();