import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (email, password) => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);
    return api.post('/login', formData);
  },
  register: (userData) => api.post('/register', userData),
  getMe: () => api.get('/users/me'),
};

export const measurementAPI = {
  create: (data) => api.post('/measurements', data),
  getAll: () => api.get('/measurements'),
  predictGuest: (data) => api.post('/predict', data),
};

export default api;
