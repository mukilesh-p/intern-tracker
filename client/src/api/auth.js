import api from './client';

// Each function returns the "data" part of the API's { success, data } response.
export const registerUser = (payload) => api.post('/auth/register', payload).then((res) => res.data.data);
export const loginUser = (payload) => api.post('/auth/login', payload).then((res) => res.data.data);
export const fetchMe = () => api.get('/auth/me').then((res) => res.data.data);
