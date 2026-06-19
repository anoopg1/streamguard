import client from './client.js';

export const login = (username, password) =>
  client.post('/api/v1/auth/login', { username, password }).then((r) => r.data.data);

export const logout = () =>
  client.post('/api/v1/auth/logout').then((r) => r.data.data);

export const me = () =>
  client.get('/api/v1/auth/me').then((r) => r.data.data);

export const refresh = () =>
  client.post('/api/v1/auth/refresh').then((r) => r.data.data);
