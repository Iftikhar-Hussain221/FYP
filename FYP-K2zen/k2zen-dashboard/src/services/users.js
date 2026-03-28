import api from './api';
import toast from 'react-hot-toast';

class UserService {
  // Admin: Get all users
  async getAll(params = {}) {
    try {
      const response = await api.get('/admin/users', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get user details
  async getById(id) {
    try {
      const response = await api.get(`/admin/users/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Create user
  async create(userData) {
    try {
      const response = await api.post('/admin/users', userData);
      toast.success('User created successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update user
  async update(id, userData) {
    try {
      const response = await api.put(`/admin/users/${id}`, userData);
      toast.success('User updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Delete user
  async delete(id) {
    try {
      const response = await api.delete(`/admin/users/${id}`);
      toast.success('User deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Block/unblock user
  async toggleBlock(id, reason = '') {
    try {
      const response = await api.patch(`/admin/users/${id}/toggle-block`, { reason });
      toast.success('User status updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Activate/deactivate user
  async toggleActive(id) {
    try {
      const response = await api.patch(`/admin/users/${id}/toggle-active`);
      toast.success('User status updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get user statistics
  async getStats() {
    try {
      const response = await api.get('/admin/users/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get user bookings
  async getUserBookings(userId, params = {}) {
    try {
      const response = await api.get(`/admin/users/${userId}/bookings`, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Get own profile
  async getMyProfile() {
    try {
      const response = await api.get('/user/profile');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Update own profile
  async updateMyProfile(profileData) {
    try {
      const response = await api.put('/user/profile', profileData);
      toast.success('Profile updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Get profile statistics
  async getMyStats() {
    try {
      const response = await api.get('/user/profile/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Get wishlist
  async getWishlist() {
    try {
      const response = await api.get('/user/profile/wishlist');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Add to wishlist
  async addToWishlist(type, itemId) {
    try {
      const response = await api.post('/user/profile/wishlist', { type, itemId });
      toast.success('Added to wishlist');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Remove from wishlist
  async removeFromWishlist(type, itemId) {
    try {
      const response = await api.delete(`/user/profile/wishlist/${type}/${itemId}`);
      toast.success('Removed from wishlist');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new UserService();