import client from './client.js';

export const getStats = (params) =>
  client.get('/api/v1/analytics/stats', { params }).then((r) => r.data.data);

export const getSessions = (params) =>
  client.get('/api/v1/analytics/sessions', { params }).then((r) => r.data.data);

export const getSession = (id) =>
  client.get(`/api/v1/analytics/sessions/${id}`).then((r) => r.data.data);

export const getViewerHistory = (params) =>
  client.get('/api/v1/analytics/viewer-history', { params }).then((r) => r.data.data);
