import api, { unwrap } from './api';

export async function saveResult(payload) {
  const response = await api.post('/tests', payload);
  return unwrap(response).result;
}

export async function getResults(params = {}) {
  const response = await api.get('/tests', { params });
  return unwrap(response);
}

export async function getResult(id) {
  const response = await api.get(`/tests/${id}`);
  return unwrap(response).result;
}

export async function deleteResult(id) {
  const response = await api.delete(`/tests/${id}`);
  return unwrap(response);
}
