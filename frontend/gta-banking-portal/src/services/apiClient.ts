import axios from 'axios';

// Determine base URL preference order:
// 1. Runtime config (window.__APP_CONFIG__)
// 2. Build-time env (VITE_API_BASE)
// 3. Fallback relative '/api'
const runtimeBase = (window as any).__APP_CONFIG__?.apiBase;
const baseURL = runtimeBase || import.meta.env.VITE_API_BASE || '/api';

const api = axios.create({
  baseURL,
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any)['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default api;
