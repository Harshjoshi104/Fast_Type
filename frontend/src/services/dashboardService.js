import api, { unwrap } from './api';

export async function getDashboard() {
  const response = await api.get('/dashboard');
  return unwrap(response);
}
