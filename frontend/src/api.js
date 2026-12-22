import axios from 'axios';

// Where the backend lives:
// - Deployed: REACT_APP_API_URL, e.g. https://your-backend.onrender.com
// - Local: not set, so use "/api" and the dev server's proxy (package.json) sends it to localhost:5000
const API_URL = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');
export const API_BASE = API_URL ? `${API_URL}/api` : '/api';

const api = axios.create({ baseURL: API_BASE });

// Attach the saved token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is missing/expired, log out and go back to the login page.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.endsWith('/login')) {
      localStorage.removeItem('token');
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

export const errorMessage = (err, fallback) => err.response?.data?.msg || fallback;

export default api;
