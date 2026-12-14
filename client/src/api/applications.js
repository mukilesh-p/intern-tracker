import api from './client';

export const fetchApplications = (params) => api.get('/applications', { params }).then((res) => res.data.data);
export const fetchStats = () => api.get('/applications/stats').then((res) => res.data.data);
export const createApplication = (payload) => api.post('/applications', payload).then((res) => res.data.data);
export const updateApplication = (id, payload) => api.put(`/applications/${id}`, payload).then((res) => res.data.data);
export const deleteApplication = (id) => api.delete(`/applications/${id}`);
