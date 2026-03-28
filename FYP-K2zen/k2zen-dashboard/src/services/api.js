import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Helper to determine role branch from URL
const getRoleFromUrl = (url) => {
  if (url.includes('/admin/')) return 'admin';
  if (url.includes('/partner/')) return 'partner';
  return 'user';
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Determine which token to use based on the request URL
    const roleBranch = getRoleFromUrl(config.url);
    const token = localStorage.getItem(`${roleBranch}_token`);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (import.meta.env.DEV) {
      console.log(`🚀 [${roleBranch.toUpperCase()}] ${config.method.toUpperCase()} ${config.url}`);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response, config } = error;

    if (response && response.status === 401) {
      const roleBranch = getRoleFromUrl(config.url);

      if (!window._isRedirecting) {
        window._isRedirecting = true;

        // Only clear the session for the role that failed
        localStorage.removeItem(`${roleBranch}_token`);
        localStorage.removeItem(`${roleBranch}_user`);

        if (!config?.url?.includes('/auth/login')) {
          toast.error(`${roleBranch.charAt(0).toUpperCase() + roleBranch.slice(1)} session expired.`);
          setTimeout(() => {
            // Redirect to appropriate login if needed, or just refresh
            // For now, let's just clear and let the route protector handle it
            window.location.reload();
            setTimeout(() => { window._isRedirecting = false; }, 3000);
          }, 1500);
        } else {
          window._isRedirecting = false;
        }
      }
    }

    return Promise.reject(error);
  }
);

export const apiService = {
  get: (url, params = {}) => api.get(url, { params }),
  post: (url, data) => api.post(url, data),
  put: (url, data) => api.put(url, data),
  patch: (url, data) => api.patch(url, data),
  delete: (url) => api.delete(url),
};

export default api;