import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:3000',

  timeout: 8000,

  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('ACCESS_TOKEN');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  },
);

export default API;
