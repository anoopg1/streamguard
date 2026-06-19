import client from './client.js';

export const getMessages = (params) =>
  client.get('/api/v1/chat/messages', { params }).then((r) => r.data.data);

export const getMessage = (id) =>
  client.get(`/api/v1/chat/messages/${id}`).then((r) => r.data.data);

export const getRules = () =>
  client.get('/api/v1/chat/rules').then((r) => r.data.data);

export const createRule = (data) =>
  client.post('/api/v1/chat/rules', data).then((r) => r.data.data);

export const updateRule = (id, data) =>
  client.put(`/api/v1/chat/rules/${id}`, data).then((r) => r.data.data);

export const deleteRule = (id) =>
  client.delete(`/api/v1/chat/rules/${id}`).then((r) => r.data.data);

export const getStats = (params) =>
  client.get('/api/v1/chat/stats', { params }).then((r) => r.data.data);
