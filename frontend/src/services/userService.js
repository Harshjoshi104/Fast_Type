import api, { API_BASE, unwrap } from './api';

export async function updateProfile(payload) {
  const response = await api.put('/users/profile', payload);
  return unwrap(response).user;
}

/**
 * Small Fetch API demonstration that does not use Axios.
 * Used by the footer status badge.
 */
export async function checkApiHealth() {
  const startedAt = performance.now();
  const response = await fetch(`${API_BASE}/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`Health check failed with ${response.status}`);
  const body = await response.json();
  return {
    status: body?.data?.status || 'unknown',
    latencyMs: Math.round(performance.now() - startedAt),
  };
}
