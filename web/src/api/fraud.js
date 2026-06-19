import client from './client.js';

export const getAlerts = (params) =>
  client.get('/api/v1/fraud/alerts', { params }).then((r) => r.data.data);

export const resolveAlert = (id, notes) =>
  client.put(`/api/v1/fraud/alerts/${id}/resolve`, { notes }).then((r) => r.data.data);

export const getStats = () =>
  client.get('/api/v1/fraud/stats').then((r) => r.data.data);
