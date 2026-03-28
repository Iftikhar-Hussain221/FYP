import api from './api';
import toast from 'react-hot-toast';

class ContactService {
  // Submit contact form (public)
  async submit(contactData) {
    try {
      const response = await api.post('/contacts', contactData);
      toast.success('Message sent successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get all contacts
  async getAll(params = {}) {
    try {
      const response = await api.get('/admin/contacts', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get contact details
  async getById(id) {
    try {
      const response = await api.get(`/admin/contacts/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update contact status
  async updateStatus(id, status) {
    try {
      const response = await api.patch(`/admin/contacts/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update contact priority
  async updatePriority(id, priority) {
    try {
      const response = await api.patch(`/admin/contacts/${id}/priority`, { priority });
      toast.success(`Priority updated to ${priority}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Assign contact
  async assign(id, assignedTo) {
    try {
      const response = await api.patch(`/admin/contacts/${id}/assign`, { assignedTo });
      toast.success('Contact assigned successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Reply to contact
  async reply(id, message) {
    try {
      const response = await api.post(`/admin/contacts/${id}/reply`, { message });
      toast.success('Reply sent successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Delete contact
  async delete(id) {
    try {
      const response = await api.delete(`/admin/contacts/${id}`);
      toast.success('Message deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get contact statistics
  async getStats() {
    try {
      const response = await api.get('/admin/contacts/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Export contacts
  async export(params = {}) {
    try {
      const response = await api.get('/admin/contacts/export', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get user's messages (user)
  async getMyMessages(params = {}) {
    try {
      const response = await api.get('/user/contacts', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new ContactService();