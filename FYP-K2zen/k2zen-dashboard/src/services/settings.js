import api from './api';
import toast from 'react-hot-toast';

class SettingsService {
  // Admin: Get all settings
  async getAll(group = null) {
    try {
      const params = group ? { group } : {};
      const response = await api.get('/admin/settings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get setting by key
  async getByKey(key) {
    try {
      const response = await api.get(`/admin/settings/${key}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Update setting
  async update(key, value) {
    try {
      const response = await api.put(`/admin/settings/${key}`, { value });
      toast.success('Setting updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Bulk update settings
  async bulkUpdate(settings) {
    try {
      const response = await api.post('/admin/settings/bulk-update', { settings });
      toast.success(`${response.data.data.updated.length} settings updated`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Reset setting to default
  async reset(key) {
    try {
      const response = await api.post(`/admin/settings/${key}/reset`);
      toast.success('Setting reset to default');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get payment settings
  async getPaymentSettings() {
    try {
      const response = await api.get('/admin/settings/payment');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get booking settings
  async getBookingSettings() {
    try {
      const response = await api.get('/admin/settings/booking');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get email settings
  async getEmailSettings() {
    try {
      const response = await api.get('/admin/settings/email');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get general settings
  async getGeneralSettings() {
    try {
      const response = await api.get('/admin/settings/general');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get SEO settings
  async getSEOSettings() {
    try {
      const response = await api.get('/admin/settings/seo');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Create new setting
  async create(settingData) {
    try {
      const response = await api.post('/admin/settings', settingData);
      toast.success('Setting created successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Delete setting
  async delete(key) {
    try {
      const response = await api.delete(`/admin/settings/${key}`);
      toast.success('Setting deleted successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Initialize default settings
  async initDefaults() {
    try {
      const response = await api.post('/admin/settings/init');
      toast.success(`Initialized ${response.data.data.created.length} settings`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get setting groups
  async getGroups() {
    try {
      const response = await api.get('/admin/settings/groups');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Public: Get public settings
  async getPublic() {
    try {
      const response = await api.get('/settings/public');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new SettingsService();