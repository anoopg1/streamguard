import client from './client.js';

export const createIncident = (data) =>
  client.post('/api/v1/evidence/incidents', data).then((r) => r.data.data);

export const getIncidents = (params) =>
  client.get('/api/v1/evidence/incidents', { params }).then((r) => r.data.data);

export const getIncident = (id) =>
  client.get(`/api/v1/evidence/incidents/${id}`).then((r) => r.data.data);

export const updateIncident = (id, data) =>
  client.put(`/api/v1/evidence/incidents/${id}`, data).then((r) => r.data.data);

export const deleteIncident = (id) =>
  client.delete(`/api/v1/evidence/incidents/${id}`).then((r) => r.data.data);

export const exportIncident = (id) =>
  client.get(`/api/v1/evidence/incidents/${id}/export`).then((r) => r.data.data);

export const addAnnotation = (id, data) =>
  client.post(`/api/v1/evidence/incidents/${id}/annotations`, data).then((r) => r.data.data);
