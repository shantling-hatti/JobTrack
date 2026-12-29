const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  // Auth
  login: (payload) => request('/auth/login.php', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register.php', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout.php', { method: 'POST' }),
  me: () => request('/auth/me.php', { method: 'GET' }),

  // Dashboard
  getStats: () => request('/dashboard/stats.php', { method: 'GET' }),

  // Jobs
  getJobs: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'All') query.append(k, v);
    });
    const qs = query.toString() ? `?${query.toString()}` : '';
    return request(`/jobs/index.php${qs}`, { method: 'GET' });
  },
  getJob: (id) => request(`/jobs/single.php?id=${id}`, { method: 'GET' }),
  createJob: (payload) => request('/jobs/index.php', { method: 'POST', body: JSON.stringify(payload) }),
  updateJob: (id, payload) => request(`/jobs/single.php?id=${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteJob: (id) => request(`/jobs/single.php?id=${id}`, { method: 'DELETE' }),
  exportCsvUrl: `${API_BASE}/jobs/export.php`,

  // Profile
  updateProfile: (payload) => request('/profile/update.php', { method: 'PUT', body: JSON.stringify(payload) }),
};
