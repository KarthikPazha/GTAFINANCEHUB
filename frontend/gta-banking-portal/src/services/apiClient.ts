import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE || 'http://localhost:8080/api';
console.log('API Client: Base URL configured as:', baseURL);
console.log('API Client: Environment VITE_API_BASE:', import.meta.env.VITE_API_BASE);

const api = axios.create({
  baseURL,
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  console.log('API Client: Making request to:', `${config.baseURL || baseURL}${config.url || ''}`);
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log('API Client: Response received:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Client: Request failed:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export default api;
