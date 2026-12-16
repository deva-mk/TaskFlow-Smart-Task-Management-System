import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const getStoredToken = () =>
  localStorage.getItem('taskflow_token') || sessionStorage.getItem('taskflow_token');

export const setStoredToken = (token, remember = true) => {
  localStorage.removeItem('taskflow_token');
  sessionStorage.removeItem('taskflow_token');
  if (!token) return;
  if (remember) {
    localStorage.setItem('taskflow_token', token);
  } else {
    sessionStorage.setItem('taskflow_token', token);
  }
};

export const clearStoredToken = () => {
  localStorage.removeItem('taskflow_token');
  sessionStorage.removeItem('taskflow_token');
};

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthAttempt) {
        clearStoredToken();
        window.dispatchEvent(new CustomEvent('taskflow:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || error?.message || fallback;

export default api;
