import client from './client.js';

export const getConfig = () =>
  client.get('/api/v1/bot/config').then((r) => r.data.data);

export const updateConfig = (data) =>
  client.put('/api/v1/bot/config', data).then((r) => r.data.data);

export const getInteractions = (params) =>
  client.get('/api/v1/bot/interactions', { params }).then((r) => r.data.data);
