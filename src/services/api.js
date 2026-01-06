import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });
          const { access } = response.data;
          localStorage.setItem('access_token', access);
          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const login = async (username, password) => {
  const response = await api.post('/auth/login/', {
    username,
    password,
  });
  return response.data;
};

export const register = async (username, email, password) => {
  const response = await api.post('/auth/register/', {
    username,
    email,
    password,
  });
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

// Templates API
export const getDocumentTemplates = async (params = {}) => {
  const response = await api.get('/templates/', { params });
  return response.data;
};

export const getTemplate = async (id) => {
  const response = await api.get(`/templates/${id}/`);
  return response.data;
};

export const createTemplate = async (formData) => {
  const response = await api.post('/templates/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const updateTemplate = async (id, data) => {
  // Check if data is FormData (for file uploads) or regular object
  const config = {};
  if (data instanceof FormData) {
    config.headers = {
      'Content-Type': 'multipart/form-data',
    };
  }
  const response = await api.patch(`/templates/${id}/`, data, config);
  return response.data;
};

export const deleteTemplate = async (id) => {
  const response = await api.delete(`/templates/${id}/`);
  return response.data;
};

export const copyTemplate = async (id) => {
  const response = await api.post(`/templates/${id}/copy/`);
  return response.data;
};

// Document Generation API (uses documents endpoint for generating customer-specific documents)
export const generateDocument = async (templateId, customerId) => {
  const response = await api.post('/documents/generate/', {
    template_id: templateId,
    customer_id: customerId,
  });
  return response.data;
};

// Categories API
export const getCategories = async () => {
  const response = await api.get('/categories/');
  return response.data;
};

export const createCategory = async (data) => {
  const response = await api.post('/categories/', data);
  return response.data;
};

// Stats API
export const getStats = async () => {
  const response = await api.get('/documents/stats/');
  return response.data;
};

// Customers API
export const getCustomers = async (params = {}) => {
  const response = await api.get('/customers/', { params });
  return response.data;
};

export const getCustomer = async (id) => {
  const response = await api.get(`/customers/${id}/`);
  return response.data;
};

export const createCustomer = async (data) => {
  // Check if data is FormData (for file uploads) or regular object
  const config = {};
  if (data instanceof FormData) {
    config.headers = {
      'Content-Type': 'multipart/form-data',
    };
  }
  const response = await api.post('/customers/', data, config);
  return response.data;
};

export const updateCustomer = async (id, data) => {
  // Check if data is FormData (for file uploads) or regular object
  const config = {};
  if (data instanceof FormData) {
    config.headers = {
      'Content-Type': 'multipart/form-data',
    };
  }
  const response = await api.patch(`/customers/${id}/`, data, config);
  return response.data;
};

export const deleteCustomer = async (id) => {
  const response = await api.delete(`/customers/${id}/`);
  return response.data;
};

export const activateCustomer = async (id) => {
  const response = await api.post(`/customers/${id}/activate/`);
  return response.data;
};

export const deactivateCustomer = async (id) => {
  const response = await api.post(`/customers/${id}/deactivate/`);
  return response.data;
};

export const getCustomerStats = async () => {
  const response = await api.get('/customers/stats/');
  return response.data;
};

// Packages API
export const getPackages = async (params = {}) => {
  const response = await api.get('/packages/', { params });
  return response.data;
};

export const getPackage = async (id) => {
  const response = await api.get(`/packages/${id}/`);
  return response.data;
};

export const createPackage = async (data) => {
  const response = await api.post('/packages/', data);
  return response.data;
};

export const updatePackage = async (id, data) => {
  const response = await api.patch(`/packages/${id}/`, data);
  return response.data;
};

export const deletePackage = async (id) => {
  const response = await api.delete(`/packages/${id}/`);
  return response.data;
};

// Package Generation API (generates all templates in package for customer, zips and downloads)
export const generatePackage = async (packageId, customerId) => {
  const response = await api.post('/packages/generate/', {
    package_id: packageId,
    customer_id: customerId,
  }, {
    responseType: 'blob', // Important for downloading zip files
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response;
};

// Generation History API
export const getGenerationHistory = async (params = {}) => {
  const response = await api.get('/generation-history/', { params });
  return response.data;
};

export const getGenerationHistoryStats = async () => {
  const response = await api.get('/generation-history/stats/');
  return response.data;
};

export default api;

