import axios from 'axios';

const API_BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

/** Axios instance used for every authenticated API call. */
const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

function readCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Double-submit CSRF: before a state-changing request, make sure the CSRF
 * cookie exists and copy its value into the X-CSRF-Token header.
 */
api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    let token = readCookie('ft_csrf');
    if (!token) {
      const response = await axios.get(`${API_BASE}/auth/csrf`, { withCredentials: true });
      token = readCookie('ft_csrf') || response.data?.data?.csrfToken;
    }
    if (token) config.headers['X-CSRF-Token'] = token;
  }
  return config;
});

/** Every backend success response wraps its payload in `data`. */
export const unwrap = (response) => response.data?.data;

/** Human-readable message from an Axios error, with a safe fallback. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (data?.message) return data.message;
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the API. Check that the backend is running.';
  return fallback;
}

export { API_BASE };
export default api;
