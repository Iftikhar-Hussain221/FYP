import api from './api';
import toast from 'react-hot-toast';

class BookingService {
  // Get user bookings
  async getMyBookings(params = {}) {
    try {
      const response = await api.get('/user/bookings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get single booking
  async getById(id) {
    try {
      const response = await api.get(`/user/bookings/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Create booking
  async create(bookingData) {
    try {
      const response = await api.post('/user/bookings', bookingData);
      toast.success('Booking created successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Cancel booking
  async cancel(id, reason = '') {
    try {
      const response = await api.patch(`/user/bookings/${id}/cancel`, { reason });
      toast.success('Booking cancelled successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Make payment
  async makePayment(id, paymentData) {
    try {
      const response = await api.post(`/user/bookings/${id}/payment`, paymentData);
      toast.success('Payment successful');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get all bookings
  async getAll(params = {}) {
    try {
      const response = await api.get('/admin/bookings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get booking details
  async getAdminBooking(id) {
    try {
      const response = await api.get(`/admin/bookings/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update booking status
  async updateStatus(id, status, reason = '') {
    try {
      const response = await api.patch(`/admin/bookings/${id}/status`, { status, reason });
      toast.success(`Booking ${status} successfully`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update payment status
  async updatePayment(id, paymentData) {
    try {
      const response = await api.patch(`/admin/bookings/${id}/payment`, paymentData);
      toast.success('Payment status updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get booking statistics
  async getStats(params = {}) {
    try {
      const response = await api.get('/admin/bookings/stats', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get hotel bookings
  async getHotelBookings(params = {}) {
    try {
      const response = await api.get('/partner/hotels/bookings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Get car bookings
  async getCarBookings(params = {}) {
    try {
      const response = await api.get('/partner/cars/bookings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Partner: Update booking status (limited)
  async updatePartnerBookingStatus(type, bookingId, status) {
    try {
      const endpoint = type === 'hotel' 
        ? `/partner/hotels/bookings/${bookingId}/status`
        : `/partner/cars/bookings/${bookingId}/status`;
      
      const response = await api.patch(endpoint, { status });
      toast.success(`Booking ${status} successfully`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Check availability
  async checkAvailability(type, itemId, dates) {
    try {
      const response = await api.post(`/bookings/check-availability/${type}/${itemId}`, dates);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Calculate price
  async calculatePrice(bookingData) {
    try {
      const response = await api.post('/bookings/calculate-price', bookingData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new BookingService();