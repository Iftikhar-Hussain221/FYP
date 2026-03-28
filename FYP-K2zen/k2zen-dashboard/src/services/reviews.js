import api from './api';
import toast from 'react-hot-toast';

class ReviewService {
  // Get reviews for an item (public)
  async getItemReviews(type, itemId, params = {}) {
    try {
      const response = await api.get(`/reviews/${type}/${itemId}`, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Create review (user)
  async create(reviewData) {
    try {
      const response = await api.post('/user/reviews', reviewData);
      toast.success('Review submitted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update review (user)
  async update(id, reviewData) {
    try {
      const response = await api.put(`/user/reviews/${id}`, reviewData);
      toast.success('Review updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Delete review (user)
  async delete(id) {
    try {
      const response = await api.delete(`/user/reviews/${id}`);
      toast.success('Review deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get all reviews
  async getAll(params = {}) {
    try {
      const response = await api.get('/admin/reviews', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get review details
  async getById(id) {
    try {
      const response = await api.get(`/admin/reviews/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update review status
  async updateStatus(id, status, reason = '') {
    try {
      const response = await api.patch(`/admin/reviews/${id}/status`, { status, reason });
      toast.success(`Review ${status} successfully`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Respond to review
  async respond(id, response) {
    try {
      const result = await api.post(`/admin/reviews/${id}/respond`, { response });
      toast.success('Response added successfully');
      return result.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Delete review
  async deleteReview(id) {
    try {
      const response = await api.delete(`/admin/reviews/${id}`);
      toast.success('Review deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Bulk update reviews
  async bulkUpdate(reviewIds, status, reason = '') {
    try {
      const response = await api.post('/admin/reviews/bulk-update', { reviewIds, status, reason });
      toast.success(`${response.data.data.modifiedCount} reviews updated`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get review statistics
  async getStats() {
    try {
      const response = await api.get('/admin/reviews/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Mark review as helpful (user)
  async markHelpful(id) {
    try {
      const response = await api.post(`/reviews/${id}/helpful`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get user's reviews (user)
  async getMyReviews(params = {}) {
    try {
      const response = await api.get('/user/reviews', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new ReviewService();