import api from './api';
import toast from 'react-hot-toast';

class AuthService {
  constructor() {
    // We don't store single token/user here anymore as they are role-specific
  }

  // Get token for specific role
  getToken(role = 'user') {
    const branch = this.getRoleBranch(role);
    return localStorage.getItem(`${branch}_token`);
  }

  // Get user for specific role
  getUser(role = 'user') {
    const branch = this.getRoleBranch(role);
    return JSON.parse(localStorage.getItem(`${branch}_user`) || 'null');
  }

  // Helper to map role to state branch
  getRoleBranch(role) {
    if (!role) return 'user';
    if (role === 'admin') return 'admin';
    if (role.includes('partner')) return 'partner';
    return 'user';
  }

  // Login user
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', credentials);
      if (response.data.token) {
        this.setSession(response.data);
      }
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Register user
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      if (response.data.token) {
        this.setSession(response.data);
        toast.success('Registration successful!');
      }
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Logout user
  logout(role = 'user') {
    this.clearSession(role);
    toast.success('Logged out successfully');
  }

  // Set session data
  setSession(authResult) {
    const { user, token } = authResult;
    const branch = this.getRoleBranch(user.role);

    localStorage.setItem(`${branch}_token`, token);
    localStorage.setItem(`${branch}_user`, JSON.stringify(user));
  }

  // Clear session data
  clearSession(role = 'user') {
    const branch = this.getRoleBranch(role);
    localStorage.removeItem(`${branch}_token`);
    localStorage.removeItem(`${branch}_user`);
  }

  // Refresh token
  async refreshToken(role = 'user') {
    try {
      const response = await api.post('/auth/refresh-token');
      this.setSession(response.data);
      return response.data;
    } catch (error) {
      this.clearSession(role);
      throw error;
    }
  }

  // Profile update helpers
  async updateProfile(profileData, role = 'user') {
    try {
      const response = await api.put('/auth/update-profile', profileData);
      const branch = this.getRoleBranch(role);
      const user = { ...this.getUser(branch), ...response.data.user };
      localStorage.setItem(`${branch}_user`, JSON.stringify(user));
      toast.success('Profile updated successfully');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

const authService = new AuthService();

export const login = authService.login.bind(authService);
export const register = authService.register.bind(authService);
export const logout = authService.logout.bind(authService);
export const getToken = authService.getToken.bind(authService);
export const getUser = authService.getUser.bind(authService);

export default authService;