import api from './api';
import toast from 'react-hot-toast';

class CustomPackageService {
  // User: Create custom package request
  async create(packageData) {
    try {
      const response = await api.post('/user/custom-packages', packageData);
      toast.success('Custom package request submitted');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Get my custom packages
  async getMyPackages(params = {}) {
    try {
      const response = await api.get('/user/custom-packages', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Get single custom package
  async getMyPackage(id) {
    try {
      const response = await api.get(`/user/custom-packages/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Update custom package
  async update(id, packageData) {
    try {
      const response = await api.put(`/user/custom-packages/${id}`, packageData);
      toast.success('Custom package updated');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Cancel custom package
  async cancel(id) {
    try {
      const response = await api.delete(`/user/custom-packages/${id}`);
      toast.success('Custom package cancelled');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Get package options
  async getOptions() {
    try {
      const response = await api.get('/user/custom-packages/options');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // User: Calculate price
  async calculatePrice(data) {
    try {
      const response = await api.post('/user/custom-packages/calculate-price', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get all custom packages
  async getAll(params = {}) {
    try {
      const response = await api.get('/admin/custom-packages', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get custom package details
  async getById(id) {
    try {
      const response = await api.get(`/admin/custom-packages/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Set final price
  async setPrice(id, price, notes = '') {
    try {
      const response = await api.patch(`/admin/custom-packages/${id}/set-price`, {
        finalPrice: price,
        adminNotes: notes,
      });
      toast.success('Final price set');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Approve custom package
  async approve(id) {
    try {
      const response = await api.patch(`/admin/custom-packages/${id}/approve`);
      toast.success('Custom package approved');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Reject custom package
  async reject(id, reason) {
    try {
      const response = await api.patch(`/admin/custom-packages/${id}/reject`, {
        rejectionReason: reason,
      });
      toast.success('Custom package rejected');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Bulk update
  async bulkUpdate(packageIds, action, notes = '') {
    try {
      const response = await api.post('/admin/custom-packages/bulk-update', {
        packageIds,
        action,
        notes,
      });
      toast.success(`${response.data.data.modifiedCount} packages updated`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Get statistics
  async getStats() {
    try {
      const response = await api.get('/admin/custom-packages/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Admin: Export packages
  async export(params = {}) {
    try {
      const response = await api.get('/admin/custom-packages/export', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new CustomPackageService();