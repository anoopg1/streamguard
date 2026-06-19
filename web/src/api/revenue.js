import client from './client.js';

export const getEvents = (params) =>
  client.get('/api/v1/revenue/events', { params }).then((r) => r.data.data);

export const getSummary = (params) =>
  client.get('/api/v1/revenue/summary', { params }).then((r) => r.data.data);

export const startSession = (title) =>
  client.post('/api/v1/revenue/sessions', { title }).then((r) => r.data.data);

export const endSession = (id) =>
  client.put(`/api/v1/revenue/sessions/${id}/end`).then((r) => r.data.data);
