const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
};

export const linksApi = {
  getAll: () => request('/links'),
  getById: (id) => request(`/links/${id}`),
  create: (data) => request('/links', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/links/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/links/${id}`, { method: 'DELETE' }),
  getAnalytics: (id) => request(`/links/${id}/analytics`),
};

export const statsApi = {
  getDashboard: () => request('/stats/dashboard'),
};

export const authApi = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),
};

export default { linksApi, statsApi, authApi };
