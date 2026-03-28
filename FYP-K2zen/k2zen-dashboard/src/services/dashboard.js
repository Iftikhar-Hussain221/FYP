import api from './api';

class DashboardService {
  // Admin: Get dashboard stats
  async getAdminStats(params = {}) {
    try {
      const response = await api.get('/admin/dashboard/stats', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get recent activities
  async getRecentActivities(limit = 10) {
    try {
      const response = await api.get('/admin/dashboard/activities', { params: { limit } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get revenue chart data
  async getRevenueData(period = 'month') {
    try {
      const response = await api.get('/admin/dashboard/revenue', { params: { period } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get booking chart data
  async getBookingData(period = 'month') {
    try {
      const response = await api.get('/admin/dashboard/bookings', { params: { period } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get top items
  async getTopItems(type = 'packages', limit = 5) {
    try {
      const response = await api.get(`/admin/dashboard/top/${type}`, { params: { limit } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get hotel dashboard stats
  async getHotelPartnerStats() {
    try {
      const response = await api.get('/partner/hotels/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get car dashboard stats
  async getCarPartnerStats() {
    try {
      const response = await api.get('/partner/cars/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get earnings data
  async getPartnerEarnings(type, period = 'monthly') {
    try {
      const endpoint = type === 'hotel' 
        ? '/partner/hotels/earnings'
        : '/partner/cars/earnings';
      const response = await api.get(endpoint, { params: { period } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Get user dashboard stats
  async getUserStats() {
    try {
      const response = await api.get('/user/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Get recommended items
  async getRecommendations(limit = 6) {
    try {
      const response = await api.get('/user/dashboard/recommendations', { params: { limit } });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new DashboardService();