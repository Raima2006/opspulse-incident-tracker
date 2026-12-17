import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

export const fetchIncidents = (params) => API.get('/incidents', { params });
export const fetchStats = () => API.get('/incidents/stats');
export const fetchRunbooks = () => API.get('/runbooks');
export const createIncident = (data) => API.post('/incidents', data);
export const updateStatus = (id, payload) => API.patch(`/incidents/${id}/status`, payload);
export const toggleStep = (id, stepOrder) => API.patch(`/incidents/${id}/step`, { stepOrder });
export const deleteIncident = (id) => API.delete(`/incidents/${id}`);