import axios from 'axios';

// One configured axios instance used by every API call.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
});

// Attach the JWT (if we have one) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server says our token is invalid/expired, log out everywhere.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register');
    if (error.response?.status === 401 && !isAuthCall) {
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

// Turns any axios error into a message we can show the user.
export function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join('. ');
  if (data?.message) return data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond.';
  if (error.request && !error.response) return 'Cannot reach the server. Is the backend running?';
  return 'Something went wrong. Please try again.';
}

export default api;
