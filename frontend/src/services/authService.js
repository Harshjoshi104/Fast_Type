import api, { unwrap } from './api';

export async function register(payload) {
  const response = await api.post('/auth/register', payload);
  return unwrap(response);
}

export async function login(payload) {
  const response = await api.post('/auth/login', payload);
  return unwrap(response);
}

export async function logout() {
  const response = await api.post('/auth/logout');
  return unwrap(response);
}

export async function getCurrentUser() {
  const response = await api.get('/auth/me');
  return unwrap(response).user;
}
